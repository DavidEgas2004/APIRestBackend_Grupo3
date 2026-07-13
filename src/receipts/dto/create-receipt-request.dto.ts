import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsInt, IsNotEmpty, ValidateNested } from 'class-validator';
import { ReceiptItemRequestDto } from './receipt-item-request.dto';

export class CreateReceiptRequestDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty({ message: 'userId no debe estar vacío' })
  @IsInt()
  userId: number;

  @ApiProperty({ type: [ReceiptItemRequestDto] })
  @ArrayNotEmpty({ message: 'items no debe estar vacío' })
  @ValidateNested({ each: true })
  @Type(() => ReceiptItemRequestDto)
  items: ReceiptItemRequestDto[];
}
