import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt/jwt.guard';
import { UserRole } from '../users/enums/user-role.enum';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  getOrders(
    @Req()
    request: Request & {
      user: {
        userId: number;
        email: string;
        role: UserRole;
      };
    },
  ) {
    return this.ordersService.getOrders(request.user.userId, request.user.role);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  getOrderById(
    @Param('id') id: string,
    @Req()
    request: Request & {
      user: {
        userId: number;
        email: string;
        role: UserRole;
      };
    },
  ) {
    return this.ordersService.getOrderById(
      Number(id),
      request.user.userId,
      request.user.role,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  createOrder(
    @Body() createOrderDto: CreateOrderDto,
    @Req()
    request: Request & {
      user: {
        userId: number;
        email: string;
        role: UserRole;
      };
    },
  ) {
    return this.ordersService.createOrder(
      createOrderDto,
      request.user.userId,
      request.user.role,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  updateOrder(
    @Param('id') id: string,
    @Body() updateOrderDto: UpdateOrderDto,
    @Req()
    request: Request & {
      user: {
        userId: number;
        email: string;
        role: UserRole;
      };
    },
  ) {
    return this.ordersService.updateOrder(
      Number(id),
      updateOrderDto,
      request.user.userId,
      request.user.role,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  deleteOrder(
    @Param('id') id: string,
    @Req()
    request: Request & {
      user: {
        userId: number;
        email: string;
        role: UserRole;
      };
    },
  ) {
    return this.ordersService.deleteOrder(
      Number(id),
      request.user.userId,
      request.user.role,
    );
  }
}
