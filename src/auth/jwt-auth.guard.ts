import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guard reutilizable: @UseGuards(JwtAuthGuard) protege cualquier endpoint
 * exigiendo un header "Authorization: Bearer <token>" válido.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
