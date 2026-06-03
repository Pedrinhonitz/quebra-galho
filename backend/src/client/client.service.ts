import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from '../reviews/entities/review.entity';
import { ServiceOffering } from '../provider/entities/service-offering.entity';
import { ServiceRequest } from '../provider/entities/service-request.entity';
import { RequestStatus } from '../provider/enums/request-status.enum';
import { User } from '../users/entities/user.entity';
import { CreateRequestDto } from './dto/create-request.dto';
import { CreateReviewDto } from './dto/create-review.dto';
import { RespondProposalDto } from './dto/respond-proposal.dto';

@Injectable()
export class ClientService {
  constructor(
    @InjectRepository(ServiceOffering)
    private readonly servicesRepository: Repository<ServiceOffering>,
    @InjectRepository(ServiceRequest)
    private readonly requestsRepository: Repository<ServiceRequest>,
    @InjectRepository(Review)
    private readonly reviewsRepository: Repository<Review>,
  ) {}

  async search(q?: string, city?: string) {
    const qb = this.servicesRepository
      .createQueryBuilder('service')
      .innerJoinAndSelect('service.provider', 'provider')
      .where('service.active = :active', { active: true });

    if (q?.trim()) {
      qb.andWhere(
        '(service.title ILIKE :q OR service.description ILIKE :q)',
        { q: `%${q.trim()}%` },
      );
    }

    if (city?.trim()) {
      qb.andWhere('provider.city ILIKE :city', { city: `%${city.trim()}%` });
    }

    const services = await qb.orderBy('service.createdAt', 'DESC').take(50).getMany();

    const results = await Promise.all(
      services.map(async (service) => {
        const avgRating = await this.getProviderAverageRating(service.providerId);
        return {
          id: service.id,
          title: service.title,
          description: service.description,
          category: service.category,
          price: service.price,
          provider: {
            id: service.provider.id,
            name: service.provider.name,
            city: service.provider.city,
          },
          averageRating: avgRating,
        };
      }),
    );

    return results;
  }

  async getServiceDetail(id: string) {
    const service = await this.servicesRepository.findOne({
      where: { id, active: true },
      relations: ['provider'],
    });
    if (!service) {
      throw new NotFoundException('Serviço não encontrado');
    }
    const avgRating = await this.getProviderAverageRating(service.providerId);
    const reviewCount = await this.reviewsRepository.count({
      where: { providerId: service.providerId },
    });
    return {
      id: service.id,
      title: service.title,
      description: service.description,
      category: service.category,
      price: service.price,
      provider: {
        id: service.provider.id,
        name: service.provider.name,
        city: service.provider.city,
        email: service.provider.email,
      },
      averageRating: avgRating,
      reviewCount,
    };
  }

  async createRequest(clientId: string, dto: CreateRequestDto) {
    const service = await this.servicesRepository.findOne({
      where: { id: dto.serviceId, active: true },
    });
    if (!service) {
      throw new NotFoundException('Serviço não encontrado');
    }
    const startsAt = new Date(dto.startsAt);
    const endsAt = new Date(dto.endsAt);
    if (endsAt <= startsAt) {
      throw new BadRequestException('Horário final deve ser após o inicial');
    }
    const request = this.requestsRepository.create({
      clientId,
      providerId: service.providerId,
      serviceId: service.id,
      startsAt,
      endsAt,
      notes: dto.notes ?? null,
      status: RequestStatus.PENDING,
    });
    return this.requestsRepository.save(request);
  }

  async countPendingProposals(clientId: string) {
    const pendingProposal = await this.requestsRepository.count({
      where: { clientId, status: RequestStatus.TIME_PROPOSED },
    });
    return { pendingProposal };
  }

  async listRequests(clientId: string, from: Date, to: Date) {
    const requests = await this.requestsRepository
      .createQueryBuilder('request')
      .leftJoinAndSelect('request.service', 'service')
      .leftJoinAndSelect('request.provider', 'provider')
      .where('request.clientId = :clientId', { clientId })
      .andWhere(
        `(
          (request.startsAt < :to AND request.endsAt > :from)
          OR (
            request.status = :timeProposed
            AND request.proposedStartsAt IS NOT NULL
            AND request.proposedEndsAt IS NOT NULL
            AND request.proposedStartsAt < :to
            AND request.proposedEndsAt > :from
          )
        )`,
        { from, to, timeProposed: RequestStatus.TIME_PROPOSED },
      )
      .orderBy('request.startsAt', 'ASC')
      .getMany();

    return Promise.all(
      requests.map(async (request) => {
        const review = await this.reviewsRepository.findOne({
          where: { serviceRequestId: request.id },
        });
        return { ...request, review };
      }),
    );
  }

  async respondProposal(
    clientId: string,
    requestId: string,
    dto: RespondProposalDto,
  ) {
    const request = await this.requestsRepository.findOne({
      where: { id: requestId, clientId },
    });
    if (!request) {
      throw new NotFoundException('Solicitação não encontrada');
    }
    if (request.status !== RequestStatus.TIME_PROPOSED) {
      throw new BadRequestException('Não há proposta de horário pendente');
    }
    if (!request.proposedStartsAt || !request.proposedEndsAt) {
      throw new BadRequestException('Proposta de horário inválida');
    }
    if (dto.accept) {
      request.startsAt = request.proposedStartsAt;
      request.endsAt = request.proposedEndsAt;
      request.status = RequestStatus.ACCEPTED;
    } else {
      request.status = RequestStatus.REFUSED;
    }
    request.proposedStartsAt = null;
    request.proposedEndsAt = null;
    return this.requestsRepository.save(request);
  }

  async createReview(clientId: string, requestId: string, dto: CreateReviewDto) {
    const request = await this.requestsRepository.findOne({
      where: { id: requestId, clientId },
    });
    if (!request) {
      throw new NotFoundException('Solicitação não encontrada');
    }
    if (request.status !== RequestStatus.COMPLETED) {
      throw new BadRequestException(
        'Só é possível avaliar serviços concluídos',
      );
    }
    const existing = await this.reviewsRepository.findOne({
      where: { serviceRequestId: requestId },
    });
    if (existing) {
      throw new BadRequestException('Este serviço já foi avaliado');
    }
    const review = this.reviewsRepository.create({
      serviceRequestId: requestId,
      clientId,
      providerId: request.providerId,
      rating: dto.rating,
      comment: dto.comment ?? null,
    });
    return this.reviewsRepository.save(review);
  }

  getProfile(user: User) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      city: user.city,
      role: user.role,
    };
  }

  private async getProviderAverageRating(providerId: string): Promise<number> {
    const result = await this.reviewsRepository
      .createQueryBuilder('review')
      .select('AVG(review.rating)', 'avg')
      .where('review.providerId = :providerId', { providerId })
      .getRawOne<{ avg: string | null }>();
    return result?.avg ? parseFloat(parseFloat(result.avg).toFixed(1)) : 0;
  }
}
