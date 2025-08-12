import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiSecurity } from '@nestjs/swagger';
import { DebtService } from './debt.service';
import { CreateDebtRecordDto } from './dto/create-debt-record.dto';
import { UpdateDebtRecordDto } from './dto/update-debt-record.dto';
import { CreateDebtTransactionDto } from './dto/create-debt-transaction.dto';
import { UpdateDebtTransactionDto } from './dto/update-debt-transaction.dto';

@ApiTags('debt')
@ApiSecurity('API_KEY')
@Controller('debt')
export class DebtController {
  constructor(private readonly debtService: DebtService) {}

  // Debt Record endpoints
  @Post('records')
  createDebtRecord(@Body() createDebtRecordDto: CreateDebtRecordDto) {
    return this.debtService.createDebtRecord(createDebtRecordDto);
  }

  @Get('records')
  findAllDebtRecords() {
    return this.debtService.findAllDebtRecords();
  }

  @Get('records/:id')
  findOneDebtRecord(@Param('id', ParseIntPipe) id: number) {
    return this.debtService.findOneDebtRecord(id);
  }

  @Patch('records/:id')
  updateDebtRecord(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDebtRecordDto: UpdateDebtRecordDto,
  ) {
    return this.debtService.updateDebtRecord(id, updateDebtRecordDto);
  }

  @Delete('records/:id')
  removeDebtRecord(@Param('id', ParseIntPipe) id: number) {
    return this.debtService.removeDebtRecord(id);
  }

  // Debt Transaction endpoints
  @Post('transactions')
  createDebtTransaction(@Body() createDebtTransactionDto: CreateDebtTransactionDto) {
    return this.debtService.createDebtTransaction(createDebtTransactionDto);
  }

  @Get('transactions')
  findAllTransactions(@Query('debtRecordId') debtRecordId?: string) {
    const parsedId = debtRecordId ? parseInt(debtRecordId, 10) : undefined;
    return this.debtService.findAllTransactions(parsedId);
  }

  @Patch('transactions/:id')
  updateDebtTransaction(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDebtTransactionDto: UpdateDebtTransactionDto,
  ) {
    return this.debtService.updateDebtTransaction(id, updateDebtTransactionDto);
  }

  @Delete('transactions/:id')
  removeDebtTransaction(@Param('id', ParseIntPipe) id: number) {
    return this.debtService.removeDebtTransaction(id);
  }

  // Summary endpoint
  @Get('summary')
  getDebtSummary() {
    return this.debtService.getDebtSummary();
  }
}
