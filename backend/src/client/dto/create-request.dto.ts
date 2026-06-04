import { IsDateString, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class CreateRequestDto {
  @IsUUID()
  serviceId: string;

  @IsDateString()
  startsAt: string;

  @IsDateString()
  endsAt: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  notes?: string;
}
