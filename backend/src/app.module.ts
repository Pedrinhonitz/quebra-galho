import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { AvailabilitySlot } from './provider/entities/availability-slot.entity';
import { ServiceOffering } from './provider/entities/service-offering.entity';
import { ServiceRequest } from './provider/entities/service-request.entity';
import { ClientModule } from './client/client.module';
import { ProviderModule } from './provider/provider.module';
import { NotificationDismissal } from './notifications/entities/notification-dismissal.entity';
import { Review } from './reviews/entities/review.entity';
import { HealthModule } from './health/health.module';
import { PasswordResetToken } from './auth/entities/password-reset-token.entity';
import { RefreshToken } from './auth/entities/refresh-token.entity';
import { User } from './users/entities/user.entity';
import { UsersModule } from './users/users.module';
import { SeedService } from './seed.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DATABASE_HOST', 'localhost'),
        port: config.get<number>('DATABASE_PORT', 5432),
        username: config.get<string>('DATABASE_USER', 'quebra-galho'),
        password: config.get<string>('DATABASE_PASSWORD', 'quebra-galho123'),
        database: config.get<string>('DATABASE_NAME', 'quebra-galho'),
        entities: [
          User,
          RefreshToken,
          PasswordResetToken,
          ServiceOffering,
          AvailabilitySlot,
          ServiceRequest,
          Review,
          NotificationDismissal,
        ],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([ServiceOffering, ServiceRequest]),
    HealthModule,
    UsersModule,
    AuthModule,
    ProviderModule,
    ClientModule,
  ],
  providers: [SeedService],
})
export class AppModule {}
