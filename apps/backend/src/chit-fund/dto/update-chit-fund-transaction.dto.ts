import { PartialType } from '@nestjs/mapped-types';
import { CreateChitFundTransactionDto } from './create-chit-fund-transaction.dto';

export class UpdateChitFundTransactionDto extends PartialType(CreateChitFundTransactionDto) {}
