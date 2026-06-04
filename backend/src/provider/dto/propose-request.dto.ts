import { IsDateString } from 'class-validator';

export class ProposeRequestDto {
  @IsDateString()
  proposedStartsAt: string;

  @IsDateString()
  proposedEndsAt: string;
}
