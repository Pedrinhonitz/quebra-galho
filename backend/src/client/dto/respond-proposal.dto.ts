import { IsBoolean } from 'class-validator';

export class RespondProposalDto {
  @IsBoolean()
  accept: boolean;
}
