import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, Min } from 'class-validator';

export class ReceiptItemRequestDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty({ message: 'productId no debe estar vacío' })
  @IsInt()
  productId: number;

  @ApiProperty({ example: 2 })
  @IsNotEmpty({ message: 'quantity no debe estar vacío' })
  @IsInt()
  @Min(1, { message: 'quantity debe ser al menos 1' })
  quantity: number;
}
