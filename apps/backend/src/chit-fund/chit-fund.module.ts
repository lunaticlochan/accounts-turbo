import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChitFundController } from './chit-fund.controller';
import { ChitFundService } from './chit-fund.service';
import { ChitFund } from './entities/chit-fund.entity';
import { ChitFundMember } from './entities/chit-fund-member.entity';
import { ChitFundTransaction } from './entities/chit-fund-transaction.entity';
import { ChitFundMonthlySession } from './entities/chit-fund-monthly-session.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ChitFund, ChitFundMember, ChitFundTransaction, ChitFundMonthlySession]),
  ],
  controllers: [ChitFundController],
  providers: [ChitFundService],
  exports: [ChitFundService],
})
export class ChitFundModule {}
