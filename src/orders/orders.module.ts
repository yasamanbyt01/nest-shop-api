import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { Order } from './entities/order.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, User]),

    PassportModule.register({
      defaultStrategy: 'jwt',
    }),
  ],

  controllers: [OrdersController],

  providers: [OrdersService],
})
export class OrdersModule {}
