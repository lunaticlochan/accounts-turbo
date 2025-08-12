import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ExpenseModule } from './expense/expense.module';
import { IncomeModule } from './income/income.module';
import { ChitFundModule } from './chit-fund/chit-fund.module';
import { DebtModule } from './debt/debt.module';
import { SecurityModule } from './common/security/security.module';
import { HealthModule } from './health/health.module';
import { AppLoggerService } from './common/services/logger.service';
import { Expense } from './expense/entities/expense.entity';
import { Income } from './income/entities/income.entity';
import { ChitFund } from './chit-fund/entities/chit-fund.entity';
import { ChitFundMember } from './chit-fund/entities/chit-fund-member.entity';
import { ChitFundTransaction } from './chit-fund/entities/chit-fund-transaction.entity';
import { ChitFundMonthlySession } from './chit-fund/entities/chit-fund-monthly-session.entity';
import { DebtRecord } from './debt/entities/debt-record.entity';
import { DebtTransaction } from './debt/entities/debt-transaction.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: parseInt(configService.get('DB_PORT', '5432')),
        username: configService.get('DB_USERNAME', 'postgres'),
        password: configService.get('DB_PASSWORD', ''),
        database: configService.get('DB_DATABASE', 'accounts'),
        entities: [Expense, Income, ChitFund, ChitFundMember, ChitFundTransaction, ChitFundMonthlySession, DebtRecord, DebtTransaction],
        synchronize: true, // Always create tables automatically
        logging: configService.get('NODE_ENV', 'development') === 'development',
        retryAttempts: 3,
        retryDelay: 3000,
      }),
      inject: [ConfigService],
    }),
    SecurityModule, // Security features including rate limiting
    HealthModule, // Health check endpoints
    ExpenseModule,
    IncomeModule,
    ChitFundModule,
    DebtModule,
  ],
  controllers: [AppController],
  providers: [AppService, AppLoggerService],
})
export class AppModule {}
