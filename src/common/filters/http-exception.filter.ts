import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiError } from '../dto/api-error.dto';

/**
 * Manejo global de errores, equivalente a @RestControllerAdvice
 * (GlobalExceptionHandler) del laboratorio Spring Boot.
 *
 * Centraliza todas las respuestas de error en un único formato (ApiError),
 * incluyendo los errores de validación de class-validator (equivalente a
 * MethodArgumentNotValidException en Spring).
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorName = 'Internal Server Error';
    let message = 'Ha ocurrido un error inesperado';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const body = res as { message?: string | string[]; error?: string };

        // class-validator devuelve un arreglo de mensajes (uno por campo)
        if (Array.isArray(body.message)) {
          message = body.message.join(', ');
          errorName = 'Validation Error';
        } else if (body.message) {
          message = body.message;
        }

        if (body.error && errorName !== 'Validation Error') {
          errorName = body.error;
        }
      }

      if (errorName === 'Internal Server Error') {
        errorName = this.resolveErrorName(status);
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const apiError = new ApiError(status, errorName, message, request.originalUrl);
    response.status(status).json(apiError);
  }

  private resolveErrorName(status: number): string {
    switch (status) {
      case HttpStatus.NOT_FOUND:
        return 'Not Found';
      case HttpStatus.BAD_REQUEST:
        return 'Bad Request';
      case HttpStatus.UNAUTHORIZED:
        return 'Unauthorized';
      case HttpStatus.FORBIDDEN:
        return 'Forbidden';
      default:
        return 'Internal Server Error';
    }
  }
}
