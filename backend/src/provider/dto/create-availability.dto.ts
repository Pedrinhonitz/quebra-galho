import { IsDateString } from 'class-validator';

export class CreateAvailabilityDto {
  @IsDateString()
  startsAt: string;

  @IsDateString()
  endsAt: string;
}
