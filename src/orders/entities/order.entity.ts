import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { User } from '../../users/entities/user.entity';
import { OrderStatus } from '../enums/order-status.enum';
import { DeliveryOption } from '../enums/delivery-option.enum';
import { PaymentMethod } from '../enums/payment-method.enum';
import { OrderItem } from './order-item.entity';

@Entity()
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'double', default: 0 })
  subtotal: number;

  @Column({ type: 'double', default: 0 })
  deliveryPrice: number;

  @Column({ type: 'double' })
  total: number;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PENDING,
  })
  status: OrderStatus;

  // Customer details captured when the order is placed.
  @Column({ type: 'varchar', length: 120, default: '' })
  customerName: string;

  @Column({ type: 'varchar', length: 255, default: '' })
  customerEmail: string;

  // Shipping address snapshot.
  @Column({ type: 'varchar', length: 120, default: '' })
  shippingName: string;

  @Column({ type: 'varchar', length: 40, default: '' })
  shippingPhone: string;

  @Column({ type: 'varchar', length: 500, default: '' })
  shippingAddressLine1: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  shippingAddressLine2: string | null;

  @Column({ type: 'varchar', length: 120, default: '' })
  shippingCity: string;

  @Column({ type: 'varchar', length: 120, default: '' })
  shippingState: string;

  @Column({ type: 'varchar', length: 30, default: '' })
  shippingZipCode: string;

  @Column({
    type: 'enum',
    enum: DeliveryOption,
    nullable: true,
  })
  deliveryOption: DeliveryOption | null;

  @Column({
    type: 'enum',
    enum: PaymentMethod,
    nullable: true,
  })
  paymentMethod: PaymentMethod | null;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User)
  user: User;

  @OneToMany(() => OrderItem, (item) => item.order)
  items: OrderItem[];
}
