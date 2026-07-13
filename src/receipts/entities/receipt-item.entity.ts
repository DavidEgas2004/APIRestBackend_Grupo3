import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Receipt } from './receipt.entity';
import { Product } from '../../products/entities/product.entity';

@Entity('receipt_items')
export class ReceiptItem {
  @PrimaryGeneratedColumn({ name: 'receipt_item_id' })
  receiptItemId: number;

  @ManyToOne(() => Receipt, (receipt) => receipt.items, { nullable: false })
  @JoinColumn({ name: 'receipt_id' })
  receipt: Receipt;

  @ManyToOne(() => Product, { nullable: false, eager: true })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ type: 'int', nullable: false })
  quantity: number;

  @Column({ name: 'unit_price', type: 'decimal', precision: 10, scale: 2, nullable: false })
  unitPrice: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false })
  subtotal: string;
}
