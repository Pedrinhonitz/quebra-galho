import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Review } from '../reviews/entities/review.entity';
import { AvailabilitySlot } from './entities/availability-slot.entity';
import { ServiceOffering } from './entities/service-offering.entity';
import { ServiceRequest } from './entities/service-request.entity';
import { ProviderGuard } from './guards/provider.guard';
import { ProviderController } from './provider.controller';
import { ProviderService } from './provider.service';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([
      ServiceOffering,
      AvailabilitySlot,
      ServiceRequest,
      Review,
    ]),
  ],
  controllers: [ProviderController],
  providers: [ProviderService, ProviderGuard],
})
export class ProviderModule {}
