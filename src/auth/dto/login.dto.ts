import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'david@mai.com' })
  @IsEmail({}, { message: 'email debe ser un correo válido' })
  @IsNotEmpty({ message: 'email no debe estar vacío' })
  email: string;

  @ApiProperty({ example: 'patitoAmarillo' })
  @IsNotEmpty({ message: 'password no debe estar vacío' })
  password: string;
}
