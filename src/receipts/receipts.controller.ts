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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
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
  create(@Body() dto: CreateReceiptRequestDto) {
    return this.receiptsService.createReceipt(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consulta un recibo por id' })
  read(@Param('id', ParseIntPipe) id: number) {
    return this.receiptsService.readReceipt(id);
  }

  @Get()
  @ApiOperation({ summary: 'Lista todos los recibos' })
  readAll() {
    return this.receiptsService.getAllReceipts();
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Lista los recibos de un usuario' })
  readByUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.receiptsService.getReceiptsByUser(userId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Elimina un recibo' })
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.receiptsService.deleteReceipt(id);
  }
}
