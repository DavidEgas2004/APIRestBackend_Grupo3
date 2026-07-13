import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Receipt } from './entities/receipt.entity';
import { ReceiptItem } from './entities/receipt-item.entity';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/entities/user.entity';
import { CreateReceiptRequestDto } from './dto/create-receipt-request.dto';
import { ReceiptResponseDto } from './dto/receipt-response.dto';
import {
  DomainBadRequestException,
  ResourceNotFoundException,
} from '../common/exceptions/app-exceptions';

@Injectable()
export class ReceiptsService {
  constructor(
    @InjectRepository(Receipt)
    private readonly receiptRepository: Repository<Receipt>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Equivalente a ReceiptService.createReceipt(...) del laboratorio Spring Boot:
   * - El total NUNCA lo envía el cliente; se calcula con el precio almacenado en BD.
   * - Se valida stock disponible antes de confirmar.
   * - El stock se descuenta automáticamente al crear el recibo.
   *
   * Se usa una transacción de base de datos (queryRunner) para que la validación
   * de stock y el descuento sean atómicos, evitando condiciones de carrera.
   */
  async createReceipt(request: CreateReceiptRequestDto): Promise<ReceiptResponseDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const user = await queryRunner.manager.findOne(User, {
        where: { userId: request.userId },
      });
      if (!user) {
        throw new ResourceNotFoundException(`Usuario no encontrado con id: ${request.userId}`);
      }

      let total = 0;
      let amountOfItems = 0;
      const items: ReceiptItem[] = [];

      for (const itemRequest of request.items) {
        const product = await queryRunner.manager.findOne(Product, {
          where: { productId: itemRequest.productId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!product) {
          throw new ResourceNotFoundException(
            `Producto no encontrado con id: ${itemRequest.productId}`,
          );
        }

        if (product.amount < itemRequest.quantity) {
          throw new DomainBadRequestException(
            `Stock insuficiente para el producto: ${product.name}`,
          );
        }

        const unitPrice = parseFloat(product.price);
        const subtotal = unitPrice * itemRequest.quantity;

        const item = queryRunner.manager.create(ReceiptItem, {
          product,
          quantity: itemRequest.quantity,
          unitPrice: unitPrice.toFixed(2),
          subtotal: subtotal.toFixed(2),
        });
        items.push(item);

        product.amount -= itemRequest.quantity;
        await queryRunner.manager.save(product);

        total += subtotal;
        amountOfItems += itemRequest.quantity;
      }

      const receipt = queryRunner.manager.create(Receipt, {
        user,
        total: total.toFixed(2),
        amountOfItems,
        items,
      });

      const savedReceipt = await queryRunner.manager.save(receipt);
      await queryRunner.commitTransaction();

      // Se relee con las relaciones ya resueltas para armar la respuesta.
      const fullReceipt = await this.receiptRepository.findOne({
        where: { receiptId: savedReceipt.receiptId },
        relations: ['user', 'items', 'items.product'],
      });

      return ReceiptResponseDto.fromEntity(fullReceipt as Receipt);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async readReceipt(id: number): Promise<ReceiptResponseDto> {
    const receipt = await this.receiptRepository.findOne({
      where: { receiptId: id },
      relations: ['user', 'items', 'items.product'],
    });
    if (!receipt) {
      throw new ResourceNotFoundException(`Recibo no encontrado con id: ${id}`);
    }
    return ReceiptResponseDto.fromEntity(receipt);
  }

  async getReceiptsByUser(userId: number): Promise<ReceiptResponseDto[]> {
    const receipts = await this.receiptRepository.find({
      where: { user: { userId } },
      relations: ['user', 'items', 'items.product'],
    });
    return receipts.map((r) => ReceiptResponseDto.fromEntity(r));
  }

  async getAllReceipts(): Promise<ReceiptResponseDto[]> {
    const receipts = await this.receiptRepository.find({
      relations: ['user', 'items', 'items.product'],
    });
    return receipts.map((r) => ReceiptResponseDto.fromEntity(r));
  }

  async deleteReceipt(id: number): Promise<void> {
    const receipt = await this.receiptRepository.findOne({ where: { receiptId: id } });
    if (!receipt) {
      throw new ResourceNotFoundException(`Recibo no encontrado con id: ${id}`);
    }
    await this.receiptRepository.remove(receipt);
  }
}
