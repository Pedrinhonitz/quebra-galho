import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User } from '../users/entities/user.entity';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { CreateServiceDto } from './dto/create-service.dto';
import { ProposeRequestDto } from './dto/propose-request.dto';
import { UpdateRequestDto } from './dto/update-request.dto';
import {
  UpdateServiceDto,
  UpdateServiceStatusDto,
} from './dto/update-service.dto';
import { ProviderGuard } from './guards/provider.guard';
import { ProviderService } from './provider.service';

@Controller('provider')
@UseGuards(JwtAuthGuard, ProviderGuard)
export class ProviderController {
  constructor(private readonly providerService: ProviderService) {}

  @Get('profile')
  async profile(@Req() req: Request & { user: User }) {
    const summary = await this.providerService.getProfileSummary(req.user.id);
    return {
      user: {
        ...this.providerService.getProfile(req.user),
        phone: req.user.phone,
        city: req.user.city,
      },
      summary,
    };
  }

  @Get('services')
  listServices(@Req() req: Request & { user: User }) {
    return this.providerService.listServices(req.user.id);
  }

  @Post('services')
  createService(
    @Req() req: Request & { user: User },
    @Body() dto: CreateServiceDto,
  ) {
    return this.providerService.createService(req.user.id, dto);
  }

  @Patch('services/:id')
  updateService(
    @Req() req: Request & { user: User },
    @Param('id') id: string,
    @Body() dto: UpdateServiceDto,
  ) {
    return this.providerService.updateService(req.user.id, id, dto);
  }

  @Patch('services/:id/status')
  updateServiceStatus(
    @Req() req: Request & { user: User },
    @Param('id') id: string,
    @Body() dto: UpdateServiceStatusDto,
  ) {
    return this.providerService.updateServiceStatus(
      req.user.id,
      id,
      dto.active,
    );
  }

  @Delete('services/:id')
  deleteService(
    @Req() req: Request & { user: User },
    @Param('id') id: string,
  ) {
    return this.providerService.deleteService(req.user.id, id);
  }

  @Get('availability')
  listAvailability(
    @Req() req: Request & { user: User },
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.providerService.listAvailability(
      req.user.id,
      new Date(from),
      new Date(to),
    );
  }

  @Post('availability')
  createAvailability(
    @Req() req: Request & { user: User },
    @Body() dto: CreateAvailabilityDto,
  ) {
    return this.providerService.createAvailability(req.user.id, dto);
  }

  @Delete('availability/:id')
  deleteAvailability(
    @Req() req: Request & { user: User },
    @Param('id') id: string,
  ) {
    return this.providerService.deleteAvailability(req.user.id, id);
  }

  @Get('requests')
  listRequests(
    @Req() req: Request & { user: User },
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.providerService.listRequests(
      req.user.id,
      new Date(from),
      new Date(to),
    );
  }

  @Get('notifications')
  listNotifications(@Req() req: Request & { user: User }) {
    return this.providerService.listNotifications(req.user.id);
  }

  @Get('notifications/count')
  notificationCount(@Req() req: Request & { user: User }) {
    return this.providerService.countPendingNotifications(req.user.id);
  }

  @Post('notifications/:requestId/dismiss')
  dismissNotification(
    @Req() req: Request & { user: User },
    @Param('requestId') requestId: string,
  ) {
    return this.providerService.dismissNotification(req.user.id, requestId);
  }

  @Patch('requests/:id')
  updateRequest(
    @Req() req: Request & { user: User },
    @Param('id') id: string,
    @Body() dto: UpdateRequestDto,
  ) {
    return this.providerService.updateRequest(req.user.id, id, dto);
  }

  @Patch('requests/:id/propose')
  proposeRequest(
    @Req() req: Request & { user: User },
    @Param('id') id: string,
    @Body() dto: ProposeRequestDto,
  ) {
    return this.providerService.proposeRequest(req.user.id, id, dto);
  }

  @Patch('requests/:id/complete')
  completeRequest(
    @Req() req: Request & { user: User },
    @Param('id') id: string,
  ) {
    return this.providerService.completeRequest(req.user.id, id);
  }

  @Get('reviews')
  listReviews(@Req() req: Request & { user: User }) {
    return this.providerService.listReviews(req.user.id);
  }
}
