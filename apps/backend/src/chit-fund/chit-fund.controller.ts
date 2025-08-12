import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiSecurity } from '@nestjs/swagger';
import { ChitFundService } from './chit-fund.service';
import { CreateChitFundDto } from './dto/create-chit-fund.dto';
import { UpdateChitFundDto } from './dto/update-chit-fund.dto';
import { CreateChitFundMemberDto } from './dto/create-chit-fund-member.dto';
import { UpdateChitFundMemberDto } from './dto/update-chit-fund-member.dto';
import { CreateChitFundTransactionDto } from './dto/create-chit-fund-transaction.dto';
import { UpdateChitFundTransactionDto } from './dto/update-chit-fund-transaction.dto';
import { CreateMonthlySessionDto } from './dto/create-monthly-session.dto';
import { UpdateMonthlySessionDto } from './dto/update-monthly-session.dto';

@ApiTags('chit-fund')
@ApiSecurity('API_KEY')
@Controller('chit-fund')
export class ChitFundController {
  constructor(private readonly chitFundService: ChitFundService) {}

  // Chit Fund Routes
  @Post()
  createChitFund(@Body() createChitFundDto: CreateChitFundDto) {
    return this.chitFundService.createChitFund(createChitFundDto);
  }

  @Get()
  findAllChitFunds() {
    return this.chitFundService.findAllChitFunds();
  }

  @Get(':id')
  findOneChitFund(@Param('id', ParseIntPipe) id: number) {
    return this.chitFundService.findOneChitFund(id);
  }

  @Put(':id')
  updateChitFund(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateChitFundDto: UpdateChitFundDto,
  ) {
    return this.chitFundService.updateChitFund(id, updateChitFundDto);
  }

  @Delete(':id')
  removeChitFund(@Param('id', ParseIntPipe) id: number) {
    return this.chitFundService.removeChitFund(id);
  }

  @Get(':id/stats')
  getChitFundStats(@Param('id', ParseIntPipe) id: number) {
    return this.chitFundService.getChitFundStats(id);
  }

  // Member Routes
  @Post('members')
  addMember(@Body() createMemberDto: CreateChitFundMemberDto) {
    return this.chitFundService.addMember(createMemberDto);
  }

  @Get(':chitFundId/members')
  getChitFundMembers(@Param('chitFundId', ParseIntPipe) chitFundId: number) {
    return this.chitFundService.getChitFundMembers(chitFundId);
  }

  @Put('members/:id')
  updateMember(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateMemberDto: UpdateChitFundMemberDto,
  ) {
    return this.chitFundService.updateMember(id, updateMemberDto);
  }

  @Delete('members/:id')
  removeMember(@Param('id', ParseIntPipe) id: number) {
    return this.chitFundService.removeMember(id);
  }

  // Transaction Routes
  @Post('transactions')
  addTransaction(@Body() createTransactionDto: CreateChitFundTransactionDto) {
    return this.chitFundService.addTransaction(createTransactionDto);
  }

  @Get(':chitFundId/transactions')
  getChitFundTransactions(@Param('chitFundId', ParseIntPipe) chitFundId: number) {
    return this.chitFundService.getChitFundTransactions(chitFundId);
  }

  @Put('transactions/:id')
  updateTransaction(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTransactionDto: UpdateChitFundTransactionDto,
  ) {
    return this.chitFundService.updateTransaction(id, updateTransactionDto);
  }

  @Delete('transactions/:id')
  removeTransaction(@Param('id', ParseIntPipe) id: number) {
    return this.chitFundService.removeTransaction(id);
  }

  // Monthly Session Routes
  @Post('monthly-sessions')
  createMonthlySession(@Body() createMonthlySessionDto: CreateMonthlySessionDto) {
    return this.chitFundService.createMonthlySession(createMonthlySessionDto);
  }

  @Get('monthly-sessions')
  getAllMonthlySessions() {
    return this.chitFundService.getAllMonthlySessions();
  }

  @Get(':chitFundId/monthly-sessions')
  getMonthlySessionsByChitFund(@Param('chitFundId', ParseIntPipe) chitFundId: number) {
    return this.chitFundService.getMonthlySessionsByChitFund(chitFundId);
  }

  @Get(':chitFundId/monthly-sessions/pending')
  getPendingMonthlySession(@Param('chitFundId', ParseIntPipe) chitFundId: number) {
    return this.chitFundService.getPendingMonthlySessionByChitFund(chitFundId);
  }

  @Put('monthly-sessions/:id')
  updateMonthlySession(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateMonthlySessionDto: UpdateMonthlySessionDto,
  ) {
    return this.chitFundService.updateMonthlySession(id, updateMonthlySessionDto);
  }

  @Delete('monthly-sessions/:id')
  removeMonthlySession(@Param('id', ParseIntPipe) id: number) {
    return this.chitFundService.deleteMonthlySession(id);
  }
}
