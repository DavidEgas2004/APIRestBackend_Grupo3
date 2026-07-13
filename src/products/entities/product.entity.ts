import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn({ name: 'product_id' })
  productId: number;

  @Column({ name: 'product_name', nullable: false })
  name: string;

  // decimal como string para no perder precisión (equivalente a BigDecimal en Java)
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false })
  price: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ type: 'int', nullable: false })
  amount: number;

  @Column({ name: 'image_url', nullable: true })
  imageUrl?: string;
}
