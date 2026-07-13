import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { Receipt } from '../../receipts/entities/receipt.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn({ name: 'user_id' })
  userId: number;

  @Column({ name: 'first_name', nullable: false })
  firstName: string;

  @Column({ name: 'last_name', nullable: false })
  lastName: string;

  @Column({ unique: true, nullable: false })
  email: string;

  // Equivalente a @JsonIgnore en el modelo de Spring: nunca se serializa en las respuestas.
  @Exclude()
  @Column({ nullable: false })
  password: string;

  @Column({ nullable: true })
  address: string;

  @Column({ name: 'phone_number', nullable: true })
  phoneNumber: string;

  @OneToMany(() => Receipt, (receipt) => receipt.user, {
    cascade: true,
  })
  receipts: Receipt[];
}
