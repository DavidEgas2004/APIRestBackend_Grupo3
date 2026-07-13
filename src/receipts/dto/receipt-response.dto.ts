import { ApiProperty } from '@nestjs/swagger';
import { Receipt } from '../entities/receipt.entity';

export class ReceiptItemResponseDto {
  @ApiProperty()
  productId: number;

  @ApiProperty()
  productName: string;

  @ApiProperty()
  quantity: number;

  @ApiProperty()
  unitPrice: string;

  @ApiProperty()
  subtotal: string;
}

export class ReceiptResponseDto {
  @ApiProperty()
  receiptId: number;

  @ApiProperty()
  userId: number;

  @ApiProperty()
  userEmail: string;

  @ApiProperty()
  total: string;

  @ApiProperty()
  amountOfItems: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty({ type: [ReceiptItemResponseDto] })
  items: ReceiptItemResponseDto[];

  static fromEntity(receipt: Receipt): ReceiptResponseDto {
    const dto = new ReceiptResponseDto();
    dto.receiptId = receipt.receiptId;
    dto.userId = receipt.user.userId;
    dto.userEmail = receipt.user.email;
    dto.total = receipt.total;
    dto.amountOfItems = receipt.amountOfItems;
    dto.createdAt = receipt.createdAt;
    dto.items = receipt.items.map((item) => ({
      productId: item.product.productId,
      productName: item.product.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      subtotal: item.subtotal,
    }));
    return dto;
  }
}
