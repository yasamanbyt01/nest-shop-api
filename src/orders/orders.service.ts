import {
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Repository } from 'typeorm';

import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../users/enums/user-role.enum';
import { OrderStatus } from './enums/order-status.enum';
import { DeliveryOption } from './enums/delivery-option.enum';
import { PaymentMethod } from './enums/payment-method.enum';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { GetOrdersDto } from './dto/get-orders.dto';
import { RedisService } from '../redis/redis.service';

const FREE_SHIPPING_THRESHOLD = 4_000_000 / 60_000;

const DELIVERY_FEES: Record<DeliveryOption, number> = {
  [DeliveryOption.STANDARD]: 2,
  [DeliveryOption.EXPRESS]: 3,
};

const roundMoney = (amount: number) =>
  Math.round((amount + Number.EPSILON) * 100) / 100;

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,

    private readonly dataSource: DataSource,
    private readonly redisService: RedisService,
  ) {}

  async createOrder(
    createOrderDto: CreateOrderDto,
    currentUserId: number,
    currentUserRole: UserRole,
  ) {
    const orderId = await this.dataSource.transaction(async (manager) => {
      const userRepository = manager.getRepository(User);
      const productRepository = manager.getRepository(Product);
      const orderRepository = manager.getRepository(Order);
      const orderItemRepository = manager.getRepository(OrderItem);

      const user = await userRepository.findOneBy({
        id: currentUserId,
      });

      if (!user) {
        throw new NotFoundException('کاربر یافت نشد.');
      }

      // Combine repeated product IDs so stock is checked correctly.
      const quantities = new Map<number, number>();

      for (const item of createOrderDto.items) {
        quantities.set(
          item.productId,
          (quantities.get(item.productId) ?? 0) + item.quantity,
        );
      }

      const productIds = [...quantities.keys()];

      // Lock products while checking stock and creating the order.
      const products = await productRepository.find({
        where: {
          id: In(productIds),
        },
        order: {
          id: 'ASC',
        },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      const productsById = new Map(
        products.map((product) => [product.id, product]),
      );

      for (const productId of productIds) {
        if (!productsById.has(productId)) {
          throw new NotFoundException(`محصول با شناسه ${productId} یافت نشد.`);
        }
      }

      const orderItemsData = productIds.map((productId) => {
        const product = productsById.get(productId)!;
        const quantity = quantities.get(productId)!;

        if (product.stockCount < quantity) {
          throw new ConflictException(
            `موجودی محصول «${product.name}» کافی نیست. موجودی فعلی: ${product.stockCount}`,
          );
        }

        const unitPrice = roundMoney(product.price);

        return {
          product,
          quantity,
          unitPrice,
          lineTotal: roundMoney(unitPrice * quantity),
        };
      });

      const subtotal = roundMoney(
        orderItemsData.reduce((sum, item) => sum + item.lineTotal, 0),
      );

      // Match the current checkout delivery rules.
      const deliveryPrice =
        subtotal >= FREE_SHIPPING_THRESHOLD
          ? 0
          : DELIVERY_FEES[createOrderDto.deliveryOption];

      const total = roundMoney(subtotal + deliveryPrice);
      const address = createOrderDto.shippingAddress;

      const order = orderRepository.create({
        subtotal,
        deliveryPrice,
        total,
        status: OrderStatus.PENDING,

        // Customer identity comes from the authenticated user.
        customerName: user.name,
        customerEmail: user.email,

        // Save an address snapshot for future order history.
        shippingName: address.name.trim(),
        shippingPhone: address.phone.trim(),
        shippingAddressLine1: address.addressLine1.trim(),
        shippingAddressLine2: address.addressLine2?.trim() || null,
        shippingCity: address.city.trim(),
        shippingState: address.state.trim(),
        shippingZipCode: address.zipCode.trim(),

        deliveryOption: createOrderDto.deliveryOption,
        paymentMethod: createOrderDto.paymentMethod,
        user,
      });

      const savedOrder = await orderRepository.save(order);

      const orderItems = orderItemsData.map((item) =>
        orderItemRepository.create({
          productId: item.product.id,
          productName: item.product.name,
          productImage: item.product.images?.[0] ?? null,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          lineTotal: item.lineTotal,
          order: savedOrder,
        }),
      );

      await orderItemRepository.save(orderItems);

      // Reserve inventory for the newly created order.
      for (const item of orderItemsData) {
        item.product.stockCount -= item.quantity;
      }

      await productRepository.save(orderItemsData.map((item) => item.product));

      return savedOrder.id;
    });

    // Invalidate only after the transaction commits.
    await this.invalidateProductsCache();

    return this.getOrderById(orderId, currentUserId, currentUserRole);
  }

  async getOrders(
    currentUserId: number,
    currentUserRole: UserRole,
    onlyMine = false,
  ) {
    const isAdmin = currentUserRole === UserRole.ADMIN && !onlyMine;

    return this.orderRepository.find({
      where: isAdmin
        ? {}
        : {
            user: {
              id: currentUserId,
            },
          },
      relations: {
        user: true,
        items: true,
      },
      order: {
        createdAt: 'DESC',
      },
      select: {
        id: true,
        subtotal: true,
        deliveryPrice: true,
        total: true,
        status: true,
        customerName: true,
        customerEmail: true,
        shippingName: true,
        shippingPhone: true,
        shippingAddressLine1: true,
        shippingAddressLine2: true,
        shippingCity: true,
        shippingState: true,
        shippingZipCode: true,
        deliveryOption: true,
        paymentMethod: true,
        createdAt: true,
        user: {
          id: true,
          name: true,
          email: true,
        },
        items: {
          id: true,
          productId: true,
          productName: true,
          productImage: true,
          unitPrice: true,
          quantity: true,
          lineTotal: true,
        },
      },
    });
  }

  async getAdminOrders(query: GetOrdersDto = new GetOrdersDto()) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.items', 'items')
      .select([
        'order.id',
        'order.subtotal',
        'order.deliveryPrice',
        'order.total',
        'order.status',
        'order.customerName',
        'order.customerEmail',
        'order.shippingName',
        'order.shippingPhone',
        'order.shippingAddressLine1',
        'order.shippingAddressLine2',
        'order.shippingCity',
        'order.shippingState',
        'order.shippingZipCode',
        'order.deliveryOption',
        'order.paymentMethod',
        'order.createdAt',
        'user.id',
        'user.name',
        'user.email',
        'items.id',
        'items.productId',
        'items.productName',
        'items.productImage',
        'items.unitPrice',
        'items.quantity',
        'items.lineTotal',
      ])
      .orderBy('order.createdAt', 'DESC')
      .addOrderBy('order.id', 'DESC');

    if (query.status) {
      queryBuilder.andWhere('order.status = :status', {
        status: query.status,
      });
    }

    const search = query.search?.trim();
    if (search) {
      const searchPattern = `%${search}%`;
      queryBuilder.andWhere(
        '(CAST(order.id AS CHAR) LIKE :search OR order.customerName LIKE :search OR order.customerEmail LIKE :search OR user.name LIKE :search OR user.email LIKE :search)',
        { search: searchPattern },
      );
    }

    const [orders, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    const groupedCounts = await this.orderRepository
      .createQueryBuilder('order')
      .select('order.status', 'status')
      .addSelect('COUNT(order.id)', 'count')
      .groupBy('order.status')
      .getRawMany<{ status: OrderStatus; count: string }>();

    const summary = {
      total: groupedCounts.reduce((sum, item) => sum + Number(item.count), 0),
      pending: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    for (const item of groupedCounts) {
      if (item.status === OrderStatus.PENDING)
        summary.pending = Number(item.count);
      if (item.status === OrderStatus.PROCESSING)
        summary.processing = Number(item.count);
      if (item.status === OrderStatus.SHIPPED)
        summary.shipped = Number(item.count);
      if (item.status === OrderStatus.DELIVERED)
        summary.delivered = Number(item.count);
      if (item.status === OrderStatus.CANCELLED)
        summary.cancelled = Number(item.count);
    }

    return {
      data: orders,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      summary,
    };
  }

  async getMyOrders(currentUserId: number, currentUserRole: UserRole) {
    return this.getOrders(currentUserId, currentUserRole, true);
  }

  async getCustomerOrders(userId: number) {
    return this.orderRepository.find({
      where: {
        user: { id: userId },
      },
      relations: {
        user: true,
        items: true,
      },
      order: {
        createdAt: 'DESC',
      },
      select: {
        id: true,
        subtotal: true,
        deliveryPrice: true,
        total: true,
        status: true,
        customerName: true,
        customerEmail: true,
        shippingName: true,
        shippingPhone: true,
        shippingAddressLine1: true,
        shippingAddressLine2: true,
        shippingCity: true,
        shippingState: true,
        shippingZipCode: true,
        deliveryOption: true,
        paymentMethod: true,
        createdAt: true,
        user: {
          id: true,
          name: true,
          email: true,
        },
        items: {
          id: true,
          productId: true,
          productName: true,
          productImage: true,
          unitPrice: true,
          quantity: true,
          lineTotal: true,
        },
      },
    });
  }

  async getOrderById(
    id: number,
    currentUserId: number,
    currentUserRole: UserRole,
  ) {
    const order = await this.orderRepository.findOne({
      where: {
        id,
      },
      relations: {
        user: true,
        items: true,
      },
      select: {
        id: true,
        subtotal: true,
        deliveryPrice: true,
        total: true,
        status: true,
        customerName: true,
        customerEmail: true,
        shippingName: true,
        shippingPhone: true,
        shippingAddressLine1: true,
        shippingAddressLine2: true,
        shippingCity: true,
        shippingState: true,
        shippingZipCode: true,
        deliveryOption: true,
        paymentMethod: true,
        createdAt: true,
        user: {
          id: true,
          name: true,
          email: true,
        },
        items: {
          id: true,
          productId: true,
          productName: true,
          productImage: true,
          unitPrice: true,
          quantity: true,
          lineTotal: true,
        },
      },
    });

    if (!order) {
      throw new NotFoundException('سفارش یافت نشد.');
    }

    if (currentUserRole !== UserRole.ADMIN && order.user.id !== currentUserId) {
      throw new ForbiddenException('شما اجازه دسترسی به این سفارش را ندارید.');
    }

    return order;
  }

  async cancelOrder(
    id: number,
    currentUserId: number,
    currentUserRole: UserRole,
  ) {
    const result = await this.dataSource.transaction(async (manager) => {
      const order = await manager
        .getRepository(Order)
        .createQueryBuilder('order')
        .innerJoinAndSelect('order.user', 'user')
        .where('order.id = :id', { id })
        .setLock('pessimistic_write')
        .getOne();

      if (!order) {
        throw new NotFoundException('سفارش یافت نشد.');
      }

      // A customer can cancel only an order that belongs to the same account.
      if (order.user.id !== currentUserId) {
        throw new ForbiddenException('شما اجازه لغو این سفارش را ندارید.');
      }

      if (order.status !== OrderStatus.PENDING) {
        throw new ConflictException(
          'فقط سفارش‌های در انتظار را می‌توان لغو کرد.',
        );
      }

      const items = await manager.getRepository(OrderItem).find({
        where: {
          order: {
            id,
          },
        },
      });

      // Keep inventory restoration and the status change in one transaction.
      const stockChanged = await this.restoreStock(manager, items);
      order.status = OrderStatus.CANCELLED;
      await manager.getRepository(Order).save(order);

      return { stockChanged };
    });

    // Run cache invalidation only after the transaction has committed.
    if (result.stockChanged) {
      await this.invalidateProductsCache();
    }

    return this.getOrderById(id, currentUserId, currentUserRole);
  }

  async updateOrder(
    id: number,
    updateOrderDto: UpdateOrderDto,
    currentUserId: number,
    currentUserRole: UserRole,
  ) {
    const result = await this.dataSource.transaction(async (manager) => {
      const order = await manager
        .getRepository(Order)
        .createQueryBuilder('order')
        .innerJoinAndSelect('order.user', 'user')
        .where('order.id = :id', { id })
        .setLock('pessimistic_write')
        .getOne();

      if (!order) {
        throw new NotFoundException('سفارش یافت نشد.');
      }

      if (
        currentUserRole !== UserRole.ADMIN &&
        order.user.id !== currentUserId
      ) {
        throw new ForbiddenException('شما اجازه ویرایش این سفارش را ندارید.');
      }

      let stockChanged = false;

      if (updateOrderDto.status !== undefined) {
        if (currentUserRole !== UserRole.ADMIN) {
          throw new ForbiddenException(
            'فقط مدیران می‌توانند وضعیت سفارش را تغییر دهند.',
          );
        }

        if (
          order.status === OrderStatus.CANCELLED &&
          updateOrderDto.status !== OrderStatus.CANCELLED
        ) {
          throw new ConflictException('سفارش لغوشده قابل فعال‌سازی مجدد نیست.');
        }

        if (
          updateOrderDto.status === OrderStatus.CANCELLED &&
          order.status !== OrderStatus.CANCELLED
        ) {
          if (
            order.status === OrderStatus.SHIPPED ||
            order.status === OrderStatus.DELIVERED
          ) {
            throw new ConflictException(
              'سفارش ارسال‌شده یا تحویل‌داده‌شده را نمی‌توان لغو کرد.',
            );
          }

          const items = await manager.getRepository(OrderItem).find({
            where: {
              order: {
                id,
              },
            },
          });

          stockChanged = await this.restoreStock(manager, items);
        }

        order.status = updateOrderDto.status;
      }

      await manager.getRepository(Order).save(order);

      return { stockChanged };
    });

    if (result.stockChanged) {
      await this.invalidateProductsCache();
    }

    return this.getOrderById(id, currentUserId, currentUserRole);
  }

  async deleteOrder(
    id: number,
    currentUserId: number,
    currentUserRole: UserRole,
  ) {
    const result = await this.dataSource.transaction(async (manager) => {
      const order = await manager
        .getRepository(Order)
        .createQueryBuilder('order')
        .innerJoinAndSelect('order.user', 'user')
        .where('order.id = :id', { id })
        .setLock('pessimistic_write')
        .getOne();

      if (!order) {
        throw new NotFoundException('سفارش یافت نشد.');
      }

      if (
        currentUserRole !== UserRole.ADMIN &&
        order.user.id !== currentUserId
      ) {
        throw new ForbiddenException('شما اجازه حذف این سفارش را ندارید.');
      }

      let stockChanged = false;

      // Pending and processing orders have reserved inventory.
      // Cancelled orders already returned their inventory.
      if (
        order.status === OrderStatus.PENDING ||
        order.status === OrderStatus.PROCESSING
      ) {
        const items = await manager.getRepository(OrderItem).find({
          where: {
            order: {
              id,
            },
          },
        });

        stockChanged = await this.restoreStock(manager, items);
      }

      await manager.getRepository(Order).delete(id);

      return { stockChanged };
    });

    if (result.stockChanged) {
      await this.invalidateProductsCache();
    }

    return {
      message: 'Order deleted successfully',
    };
  }

  private async restoreStock(
    manager: EntityManager,
    items: OrderItem[],
  ): Promise<boolean> {
    if (items.length === 0) {
      return false;
    }

    const quantities = new Map<number, number>();

    for (const item of items) {
      quantities.set(
        item.productId,
        (quantities.get(item.productId) ?? 0) + item.quantity,
      );
    }

    const productRepository = manager.getRepository(Product);

    const products = await productRepository.find({
      where: {
        id: In([...quantities.keys()]),
      },
      order: {
        id: 'ASC',
      },
      lock: {
        mode: 'pessimistic_write',
      },
    });

    for (const product of products) {
      product.stockCount += quantities.get(product.id) ?? 0;
    }

    if (products.length > 0) {
      await productRepository.save(products);
    }

    return products.length > 0;
  }

  private async invalidateProductsCache() {
    try {
      await this.redisService.del('products');
    } catch (error) {
      // The order transaction has already committed.
      // Do not report a failed order because Redis is unavailable.
      this.logger.warn(
        `Could not invalidate product cache: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
