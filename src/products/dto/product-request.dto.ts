import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class ProductRequestDto {
  @ApiProperty({ example: 'Laptop Lenovo' })
  @IsNotEmpty({ message: 'name no debe estar vacío' })
  @IsString()
  name: string;

  @ApiProperty({ example: 850.99 })
  @IsNotEmpty({ message: 'price no debe estar vacío' })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'price debe ser numérico con máximo 2 decimales' })
  @Min(0.01, { message: 'price debe ser mayor a 0' })
  price: number;

  @ApiProperty({ example: 'Laptop para desarrollo de software', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 10 })
  @IsNotEmpty({ message: 'amount no debe estar vacío' })
  @IsNumber()
  @Min(0, { message: 'amount no puede ser negativo' })
  amount: number;

  @ApiProperty({ example: 'https://example.com/laptop.jpg', required: false })
  @IsOptional()
  @IsString()
  imageUrl?: string;
}
