import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { User } from '../users/entities/user.entity';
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

  async createOrder(createOrderDto: CreateOrderDto) {
    const user = await this.userRepository.findOneBy({
      id: createOrderDto.userId,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const order = this.orderRepository.create({
      total: createOrderDto.total,
      status: createOrderDto.status,
      user,
    });

    return this.orderRepository.save(order);
  }

  async getOrders() {
    return this.orderRepository.find({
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

  async getOrderById(id: number) {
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

    return order;
  }

  async updateOrder(id: number, updateOrderDto: UpdateOrderDto) {
    const order = await this.orderRepository.findOneBy({ id });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (updateOrderDto.userId !== undefined) {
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

  async deleteOrder(id: number) {
    const result = await this.orderRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException('Order not found');
    }

    return { message: 'Order deleted successfully' };
  }
}
