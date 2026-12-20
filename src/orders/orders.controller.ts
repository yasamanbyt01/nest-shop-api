import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  Query,
  UseGuards,
} from '@nestjs/common';

import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { GetOrdersDto } from './dto/get-orders.dto';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt/jwt.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles/roles.guard';
import { UserRole } from '../users/enums/user-role.enum';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth()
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

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get('admin')
  getAdminOrders(@Query() query: GetOrdersDto) {
    return this.ordersService.getAdminOrders(query);
  }

  // Always scope profile order history to the authenticated user,
  // including when the current account has the admin role.
  @UseGuards(JwtAuthGuard)
  @Get('mine')
  getMyOrders(
    @Req()
    request: Request & {
      user: {
        userId: number;
        email: string;
        role: UserRole;
      };
    },
  ) {
    return this.ordersService.getMyOrders(
      request.user.userId,
      request.user.role,
    );
  }

  // Customer detail history is intentionally admin-only and scoped in the DB.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get('admin/customer/:userId')
  getCustomerOrders(@Param('userId', ParseIntPipe) userId: number) {
    return this.ordersService.getCustomerOrders(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  getOrderById(
    @Param('id', ParseIntPipe) id: number,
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
      id,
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

  // Customers may cancel only their own pending orders. The service
  // enforces ownership, status, inventory restoration, and cache invalidation.
  @UseGuards(JwtAuthGuard)
  @Patch(':id/cancel')
  cancelOrder(
    @Param('id', ParseIntPipe) id: number,
    @Req()
    request: Request & {
      user: {
        userId: number;
        email: string;
        role: UserRole;
      };
    },
  ) {
    return this.ordersService.cancelOrder(
      id,
      request.user.userId,
      request.user.role,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  updateOrder(
    @Param('id', ParseIntPipe) id: number,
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
      id,
      updateOrderDto,
      request.user.userId,
      request.user.role,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  deleteOrder(
    @Param('id', ParseIntPipe) id: number,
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
      id,
      request.user.userId,
      request.user.role,
    );
  }
}
