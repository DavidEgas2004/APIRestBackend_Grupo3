import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { RegisterUserDto } from './dto/register-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import {
  DomainBadRequestException,
  ResourceNotFoundException,
} from '../common/exceptions/app-exceptions';

const SALT_ROUNDS = 10;

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async registerUser(request: RegisterUserDto): Promise<UserResponseDto> {
    const existing = await this.userRepository.findOne({
      where: { email: request.email },
    });
    if (existing) {
      throw new DomainBadRequestException('El correo ya se encuentra registrado');
    }

    const hashedPassword = await bcrypt.hash(request.password, SALT_ROUNDS);

    const user = this.userRepository.create({
      firstName: request.firstName,
      lastName: request.lastName,
      email: request.email,
      password: hashedPassword,
      address: request.address,
      phoneNumber: request.phoneNumber,
    });

    const savedUser = await this.userRepository.save(user);
    return UserResponseDto.fromEntity(savedUser);
  }

  async readUser(id: number): Promise<UserResponseDto> {
    const user = await this.findUserEntity(id);
    return UserResponseDto.fromEntity(user);
  }

  async updateUser(id: number, request: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.findUserEntity(id);

    if (request.firstName !== undefined) user.firstName = request.firstName;
    if (request.lastName !== undefined) user.lastName = request.lastName;

    if (request.email !== undefined && request.email !== user.email) {
      const existing = await this.userRepository.findOne({
        where: { email: request.email },
      });
      if (existing) {
        throw new DomainBadRequestException('El correo ya se encuentra registrado');
      }
      user.email = request.email;
    }

    if (request.password) {
      user.password = await bcrypt.hash(request.password, SALT_ROUNDS);
    }

    if (request.address !== undefined) user.address = request.address;
    if (request.phoneNumber !== undefined) user.phoneNumber = request.phoneNumber;

    const updatedUser = await this.userRepository.save(user);
    return UserResponseDto.fromEntity(updatedUser);
  }

  async deleteUser(id: number): Promise<void> {
    const user = await this.findUserEntity(id);
    await this.userRepository.remove(user);
  }

  async findUserEntity(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { userId: id } });
    if (!user) {
      throw new ResourceNotFoundException(`Usuario no encontrado con id: ${id}`);
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }
}
