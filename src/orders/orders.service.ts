import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../users/enums/user-role.enum';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createOrder(
    createOrderDto: CreateOrderDto,
    currentUserId: number,
    currentUserRole: UserRole,
  ) {
    let userId = currentUserId;

    if (currentUserRole === UserRole.ADMIN) {
      if (createOrderDto.userId !== undefined) {
        userId = createOrderDto.userId;
      }
    } else if (createOrderDto.userId !== undefined) {
      throw new ForbiddenException('Users cannot choose the order owner');
    }

    const user = await this.userRepository.findOneBy({
      id: userId,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const order = this.orderRepository.create({
      total: createOrderDto.total,
      status: createOrderDto.status,
      user,
    });

    const savedOrder = await this.orderRepository.save(order);

    return this.getOrderById(savedOrder.id, currentUserId, currentUserRole);
  }

  async getOrders(currentUserId: number, currentUserRole: UserRole) {
    const isAdmin = currentUserRole === UserRole.ADMIN;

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
      },
      select: {
        id: true,
        total: true,
        status: true,
        user: {
          id: true,
          name: true,
          email: true,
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
      where: { id },
      relations: {
        user: true,
      },
      select: {
        id: true,
        total: true,
        status: true,
        user: {
          id: true,
          name: true,
          email: true,
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (currentUserRole !== UserRole.ADMIN && order.user.id !== currentUserId) {
      throw new ForbiddenException('You are not allowed to access this order');
    }

    return order;
  }

  async updateOrder(
    id: number,
    updateOrderDto: UpdateOrderDto,
    currentUserId: number,
    currentUserRole: UserRole,
  ) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: {
        user: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (currentUserRole !== UserRole.ADMIN && order.user.id !== currentUserId) {
      throw new ForbiddenException('You are not allowed to update this order');
    }

    if (updateOrderDto.userId !== undefined) {
      if (currentUserRole !== UserRole.ADMIN) {
        throw new ForbiddenException('Only admins can change the order owner');
      }

      const user = await this.userRepository.findOneBy({
        id: updateOrderDto.userId,
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      order.user = user;
    }

    if (updateOrderDto.total !== undefined) {
      order.total = updateOrderDto.total;
    }

    if (updateOrderDto.status !== undefined) {
      order.status = updateOrderDto.status;
    }

    return this.orderRepository.save(order);
  }

  async deleteOrder(
    id: number,
    currentUserId: number,
    currentUserRole: UserRole,
  ) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: {
        user: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (currentUserRole !== UserRole.ADMIN && order.user.id !== currentUserId) {
      throw new ForbiddenException('You are not allowed to delete this order');
    }

    await this.orderRepository.delete(id);

    return { message: 'Order deleted successfully' };
  }
}
