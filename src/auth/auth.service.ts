import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { InvalidCredentialsException } from '../common/exceptions/app-exceptions';
import { UserResponseDto } from '../users/dto/user-response.dto';

export interface LoginResult {
  accessToken: string;
  user: UserResponseDto;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Equivalente a UserService.loginUser(...) del laboratorio Spring Boot,
   * extendido para emitir un token JWT (requisito de este grupo: JWT + Guards).
   */
  async login(request: LoginDto): Promise<LoginResult> {
    const user = await this.usersService.findByEmail(request.email);
    if (!user) {
      throw new InvalidCredentialsException();
    }

    const passwordMatches = await bcrypt.compare(request.password, user.password);
    if (!passwordMatches) {
      throw new InvalidCredentialsException();
    }

    const payload = { sub: user.userId, email: user.email };
    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: UserResponseDto.fromEntity(user),
    };
  }
}
