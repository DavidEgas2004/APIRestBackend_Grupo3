import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { ReceiptItem } from './receipt-item.entity';

@Entity('receipts')
export class Receipt {
  @PrimaryGeneratedColumn({ name: 'receipt_id' })
  receiptId: number;

  @ManyToOne(() => User, (user) => user.receipts, { nullable: false })
  @JoinColumn({ name: 'created_by' })
  user: User;

  @OneToMany(() => ReceiptItem, (item) => item.receipt, {
    cascade: true,
    eager: true,
  })
  items: ReceiptItem[];

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false })
  total: string;

  @Column({ name: 'amount_of_items', nullable: false })
  amountOfItems: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
