import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { Order } from './order.entity';

@Entity()
export class OrderItem {
  @PrimaryGeneratedColumn()
  id: number;

  // Snapshot of the product at purchase time.
  // This is deliberately not a required Product relation.
  @Column({ type: 'int' })
  productId: number;

  @Column()
  productName: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  productImage: string | null;

  @Column({ type: 'double' })
  unitPrice: number;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'double' })
  lineTotal: number;

  @ManyToOne(() => Order, (order) => order.items, {
    onDelete: 'CASCADE',
  })
  order: Order;
}
