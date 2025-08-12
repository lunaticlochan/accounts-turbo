import { PartialType } from '@nestjs/mapped-types';
import { CreateChitFundDto } from './create-chit-fund.dto';

export class UpdateChitFundDto extends PartialType(CreateChitFundDto) {}
