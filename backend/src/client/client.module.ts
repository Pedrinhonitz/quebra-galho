import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationDismissal } from '../notifications/entities/notification-dismissal.entity';
import { Review } from '../reviews/entities/review.entity';
import { ServiceOffering } from '../provider/entities/service-offering.entity';
import { ServiceRequest } from '../provider/entities/service-request.entity';
import { ClientController } from './client.controller';
import { ClientService } from './client.service';
import { ClientGuard } from './guards/client.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ServiceOffering,
      ServiceRequest,
      Review,
      NotificationDismissal,
    ]),
  ],
  controllers: [ClientController],
  providers: [ClientService, ClientGuard],
})
export class ClientModule {}
