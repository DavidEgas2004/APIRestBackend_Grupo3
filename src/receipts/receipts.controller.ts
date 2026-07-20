import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ReceiptsService } from './receipts.service';
import { CreateReceiptRequestDto } from './dto/create-receipt-request.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('receipts')
@Controller('api/receipts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReceiptsController {
  constructor(private readonly receiptsService: ReceiptsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crea un recibo (calcula total y descuenta stock)' })
  @ApiResponse({ status: 201, description: 'Recibo creado exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos inválidos o stock insuficiente' })
  create(@Body() dto: CreateReceiptRequestDto) {
    return this.receiptsService.createReceipt(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consulta un recibo por id' })
  @ApiResponse({ status: 200, description: 'Recibo encontrado' })
  @ApiResponse({ status: 404, description: 'Recibo no encontrado' })
  read(@Param('id', ParseIntPipe) id: number) {
    return this.receiptsService.readReceipt(id);
  }

  @Get()
  @ApiOperation({ summary: 'Lista todos los recibos' })
  @ApiResponse({ status: 200, description: 'Lista de recibos devuelta' })
  readAll() {
    return this.receiptsService.getAllReceipts();
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Lista los recibos de un usuario' })
  @ApiResponse({ status: 200, description: 'Lista de recibos del usuario' })
  readByUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.receiptsService.getReceiptsByUser(userId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Elimina un recibo' })
  @ApiResponse({ status: 204, description: 'Recibo eliminado exitosamente' })
  @ApiResponse({ status: 404, description: 'Recibo no encontrado' })
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.receiptsService.deleteReceipt(id);
  }
}
