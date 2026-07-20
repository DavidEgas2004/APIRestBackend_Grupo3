import 'reflect-metadata';
import { NestFactory, Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Equivalente a @CrossOrigin(origins = "http://localhost:5173") de los controladores Spring.
  app.enableCors({
    origin: 'http://localhost:5173',
  });

  // Equivalente a @Valid + MethodArgumentNotValidException: valida DTOs automáticamente.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Asegura que @Exclude() (password) se respete en TODAS las respuestas serializadas.
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  // Equivalente a @RestControllerAdvice (GlobalExceptionHandler).
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Equivalente a springdoc-openapi (Swagger/OpenAPI).
  const config = new DocumentBuilder()
    .setTitle('API REST E-commerce - Grupo 3')
    .setDescription('NestJS + TypeORM + PostgreSQL + JWT ')
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      }
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, document);

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') ?? 8000;
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`API corriendo en http://localhost:${port}`);
  // eslint-disable-next-line no-console
  console.log(`Swagger disponible en http://localhost:${port}/swagger`);
}
bootstrap();
