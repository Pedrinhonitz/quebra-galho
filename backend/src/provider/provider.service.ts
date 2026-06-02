import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { AuthService } from '../auth/auth.service';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateRequestDto } from './dto/update-request.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { AvailabilitySlot } from './entities/availability-slot.entity';
import { ServiceOffering } from './entities/service-offering.entity';
import { ServiceRequest } from './entities/service-request.entity';
import { RequestStatus } from './enums/request-status.enum';

@Injectable()
export class ProviderService {
  constructor(
    private readonly authService: AuthService,
    @InjectRepository(ServiceOffering)
    private readonly servicesRepository: Repository<ServiceOffering>,
    @InjectRepository(AvailabilitySlot)
    private readonly availabilityRepository: Repository<AvailabilitySlot>,
    @InjectRepository(ServiceRequest)
    private readonly requestsRepository: Repository<ServiceRequest>,
  ) {}

  getProfile(user: User) {
    return this.authService.toUserView(user);
  }

  async getProfileSummary(providerId: string) {
    const services = await this.listServices(providerId);
    const activeCount = services.filter((s) => s.active).length;
    const inactiveCount = services.length - activeCount;
    return { activeCount, inactiveCount, totalCount: services.length };
  }

  listServices(providerId: string) {
    return this.servicesRepository.find({
      where: { providerId },
      order: { createdAt: 'DESC' },
    });
  }

  async createService(providerId: string, dto: CreateServiceDto) {
    const service = this.servicesRepository.create({
      providerId,
      title: dto.title,
      description: dto.description,
      category: dto.category,
      price: dto.price,
      active: true,
    });
    return this.servicesRepository.save(service);
  }

  async updateService(providerId: string, id: string, dto: UpdateServiceDto) {
    const service = await this.findOwnedService(providerId, id);
    Object.assign(service, dto);
    return this.servicesRepository.save(service);
  }

  async updateServiceStatus(
    providerId: string,
    id: string,
    active: boolean,
  ) {
    const service = await this.findOwnedService(providerId, id);
    service.active = active;
    return this.servicesRepository.save(service);
  }

  async deleteService(providerId: string, id: string) {
    const service = await this.findOwnedService(providerId, id);
    await this.servicesRepository.remove(service);
    return { success: true };
  }

  listAvailability(providerId: string, from: Date, to: Date) {
    return this.availabilityRepository
      .createQueryBuilder('slot')
      .where('slot.providerId = :providerId', { providerId })
      .andWhere('slot.startsAt < :to', { to })
      .andWhere('slot.endsAt > :from', { from })
      .orderBy('slot.startsAt', 'ASC')
      .getMany();
  }

  async createAvailability(providerId: string, dto: CreateAvailabilityDto) {
    const startsAt = new Date(dto.startsAt);
    const endsAt = new Date(dto.endsAt);
    if (endsAt <= startsAt) {
      throw new BadRequestException('Horário final deve ser após o inicial');
    }
    const slot = this.availabilityRepository.create({
      providerId,
      startsAt,
      endsAt,
    });
    return this.availabilityRepository.save(slot);
  }

  async deleteAvailability(providerId: string, id: string) {
    const slot = await this.availabilityRepository.findOne({
      where: { id, providerId },
    });
    if (!slot) {
      throw new NotFoundException('Disponibilidade não encontrada');
    }
    await this.availabilityRepository.remove(slot);
    return { success: true };
  }

  listRequests(providerId: string, from: Date, to: Date) {
    return this.requestsRepository
      .createQueryBuilder('request')
      .leftJoinAndSelect('request.client', 'client')
      .leftJoinAndSelect('request.service', 'service')
      .where('request.providerId = :providerId', { providerId })
      .andWhere('request.startsAt < :to', { to })
      .andWhere('request.endsAt > :from', { from })
      .orderBy('request.startsAt', 'ASC')
      .getMany();
  }

  async updateRequest(
    providerId: string,
    id: string,
    dto: UpdateRequestDto,
  ) {
    const request = await this.requestsRepository.findOne({
      where: { id, providerId },
    });
    if (!request) {
      throw new NotFoundException('Solicitação não encontrada');
    }
    if (request.status !== RequestStatus.PENDING) {
      throw new BadRequestException('Solicitação já foi processada');
    }
    if (
      dto.status !== RequestStatus.ACCEPTED &&
      dto.status !== RequestStatus.REFUSED
    ) {
      throw new BadRequestException('Status inválido');
    }
    request.status = dto.status;
    return this.requestsRepository.save(request);
  }

  private async findOwnedService(providerId: string, id: string) {
    const service = await this.servicesRepository.findOne({
      where: { id, providerId },
    });
    if (!service) {
      throw new NotFoundException('Serviço não encontrado');
    }
    return service;
  }
}
