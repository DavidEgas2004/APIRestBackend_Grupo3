import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Equivalente a ResourceNotFoundException del laboratorio Spring Boot.
 */
export class ResourceNotFoundException extends HttpException {
  constructor(message: string) {
    super(message, HttpStatus.NOT_FOUND);
  }
}

/**
 * Equivalente a BadRequestException del laboratorio Spring Boot.
 * (Se usa un nombre distinto al HttpException nativo de Nest para no chocar con él).
 */
export class DomainBadRequestException extends HttpException {
  constructor(message: string) {
    super(message, HttpStatus.BAD_REQUEST);
  }
}

/**
 * Equivalente a InvalidCredentialsException del laboratorio Spring Boot.
 */
export class InvalidCredentialsException extends HttpException {
  constructor() {
    super('Credenciales inválidas', HttpStatus.UNAUTHORIZED);
  }
}
