import { ApiProperty } from '@nestjs/swagger';
import { User } from '../entities/user.entity';

/**
 * Equivalente al record UserResponse del laboratorio Spring Boot.
 * Nunca incluye el password.
 */
export class UserResponseDto {
  @ApiProperty()
  userId: number;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ nullable: true })
  address: string;

  @ApiProperty({ nullable: true })
  phoneNumber: string;

  static fromEntity(user: User): UserResponseDto {
    const dto = new UserResponseDto();
    dto.userId = user.userId;
    dto.firstName = user.firstName;
    dto.lastName = user.lastName;
    dto.email = user.email;
    dto.address = user.address;
    dto.phoneNumber = user.phoneNumber;
    return dto;
  }
}
