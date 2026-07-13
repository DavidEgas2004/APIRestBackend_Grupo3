import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class RegisterUserDto {
  @ApiProperty({ example: 'David' })
  @IsNotEmpty({ message: 'firstName no debe estar vacío' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Egas' })
  @IsNotEmpty({ message: 'lastName no debe estar vacío' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: 'david@mail.com' })
  @IsEmail({}, { message: 'email debe ser un correo válido' })
  @IsNotEmpty({ message: 'email no debe estar vacío' })
  email: string;

  @ApiProperty({ example: 'PlatanoAmarillo' })
  @IsNotEmpty({ message: 'password no debe estar vacío' })
  @IsString()
  password: string;

  @ApiProperty({ example: 'Quito', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ example: '0999999999', required: false })
  @IsOptional()
  @IsString()
  phoneNumber?: string;
}
