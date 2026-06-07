import {
  Body,
  Controller,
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
import { ClientService } from './client.service';
import { CreateRequestDto } from './dto/create-request.dto';
import { CreateReviewDto } from './dto/create-review.dto';
import { RespondProposalDto } from './dto/respond-proposal.dto';
import { ClientGuard } from './guards/client.guard';

@Controller('client')
@UseGuards(JwtAuthGuard, ClientGuard)
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  @Get('profile')
  profile(@Req() req: Request & { user: User }) {
    return this.clientService.getProfile(req.user);
  }

  @Get('search')
  search(@Query('q') q?: string, @Query('city') city?: string) {
    return this.clientService.search(q, city);
  }

  @Get('services/:id')
  getService(@Param('id') id: string) {
    return this.clientService.getServiceDetail(id);
  }

  @Post('requests')
  createRequest(
    @Req() req: Request & { user: User },
    @Body() dto: CreateRequestDto,
  ) {
    return this.clientService.createRequest(req.user.id, dto);
  }

  @Get('requests/:id')
  getRequest(
    @Req() req: Request & { user: User },
    @Param('id') id: string,
  ) {
    return this.clientService.getRequest(req.user.id, id);
  }

  @Post('requests/:id/confirm-payment')
  confirmPayment(
    @Req() req: Request & { user: User },
    @Param('id') id: string,
  ) {
    return this.clientService.confirmPayment(req.user.id, id);
  }

  @Get('notifications')
  listNotifications(@Req() req: Request & { user: User }) {
    return this.clientService.listNotifications(req.user.id);
  }

  @Get('notifications/count')
  notificationCount(@Req() req: Request & { user: User }) {
    return this.clientService.countPendingProposals(req.user.id);
  }

  @Post('notifications/:requestId/dismiss')
  dismissNotification(
    @Req() req: Request & { user: User },
    @Param('requestId') requestId: string,
  ) {
    return this.clientService.dismissNotification(req.user.id, requestId);
  }

  @Get('requests')
  listRequests(
    @Req() req: Request & { user: User },
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.clientService.listRequests(
      req.user.id,
      new Date(from),
      new Date(to),
    );
  }

  @Patch('requests/:id/proposal')
  respondProposal(
    @Req() req: Request & { user: User },
    @Param('id') id: string,
    @Body() dto: RespondProposalDto,
  ) {
    return this.clientService.respondProposal(req.user.id, id, dto);
  }

  @Post('requests/:id/reviews')
  createReview(
    @Req() req: Request & { user: User },
    @Param('id') id: string,
    @Body() dto: CreateReviewDto,
  ) {
    return this.clientService.createReview(req.user.id, id, dto);
  }
}
