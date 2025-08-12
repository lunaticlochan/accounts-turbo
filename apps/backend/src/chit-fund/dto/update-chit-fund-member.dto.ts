import { PartialType } from '@nestjs/mapped-types';
import { CreateChitFundMemberDto } from './create-chit-fund-member.dto';

export class UpdateChitFundMemberDto extends PartialType(CreateChitFundMemberDto) {}
