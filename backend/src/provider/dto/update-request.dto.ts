import { IsIn } from 'class-validator';
import { RequestStatus } from '../enums/request-status.enum';

export class UpdateRequestDto {
  @IsIn([RequestStatus.ACCEPTED, RequestStatus.REFUSED])
  status: RequestStatus.ACCEPTED | RequestStatus.REFUSED;
}
