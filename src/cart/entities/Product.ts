import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { Product as ProductModel } from '../models';

@Entity('products')
export class Product {
  constructor(partial?: Partial<ProductModel>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, nullable: false })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false })
  price: number;
}
