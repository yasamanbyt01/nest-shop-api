import {
  AfterLoad,
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Category } from '../../categories/entities/category.entity';

@Entity()
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  sku: string;

  @Column({ type: 'double' })
  price: number;

  @Column({ type: 'double', nullable: true })
  originalPrice: number | null;

  @Column({ type: 'double', default: 0 })
  rating: number;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text' })
  longDescription: string;

  @Column({ type: 'int', default: 0 })
  stockCount: number;

  inStock: boolean;

  @AfterLoad()
  setInStock() {
    this.inStock = this.stockCount > 0;
  }

  @Column()
  seller: string;

  @Column({ type: 'json' })
  features: string[];

  @Column({ type: 'json' })
  colors: {
    name: string;
    value: string;
    hex: string;
  }[];

  @Column({ type: 'json' })
  sizes: string[];

  @Column({ type: 'json' })
  images: string[];

  @Column({ type: 'json' })
  tags: string[];

  @Column({ type: 'json' })
  specifications: Record<string, string | number>;

  @Column({ type: 'json' })
  shippingInfo: {
    freeOver: number;
    delivery: string;
    returns: string;
  };

  @ManyToOne(() => Category, (category) => category.products)
  category: Category;
}
