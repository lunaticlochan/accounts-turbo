import { PartialType } from '@nestjs/mapped-types';
import { CreateDebtRecordDto } from './create-debt-record.dto';

export class UpdateDebtRecordDto extends PartialType(CreateDebtRecordDto) {}
