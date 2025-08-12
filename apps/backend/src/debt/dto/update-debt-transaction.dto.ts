import { PartialType } from '@nestjs/mapped-types';
import { CreateDebtTransactionDto } from './create-debt-transaction.dto';

export class UpdateDebtTransactionDto extends PartialType(CreateDebtTransactionDto) {}
