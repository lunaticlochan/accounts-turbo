import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DebtService } from './debt.service';
import { DebtController } from './debt.controller';
import { DebtRecord } from './entities/debt-record.entity';
import { DebtTransaction } from './entities/debt-transaction.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DebtRecord, DebtTransaction])],
  controllers: [DebtController],
  providers: [DebtService],
  exports: [DebtService],
})
export class DebtModule {}
