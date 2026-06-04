import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { RequestStatus } from './provider/enums/request-status.enum';
import { ServiceOffering } from './provider/entities/service-offering.entity';
import { ServiceRequest } from './provider/entities/service-request.entity';
import { UserRole } from './users/user-role.enum';
import { User } from './users/entities/user.entity';
import { UsersService } from './users/users.service';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    private readonly usersService: UsersService,
    @InjectRepository(ServiceOffering)
    private readonly servicesRepository: Repository<ServiceOffering>,
    @InjectRepository(ServiceRequest)
    private readonly requestsRepository: Repository<ServiceRequest>,
  ) {}

  async onModuleInit() {
    await this.run();
  }

  async run() {
    let provider = await this.usersService.findByEmail('admin@admin.com');
    if (!provider) {
      const passwordHash = await bcrypt.hash('admin', 10);
      provider = await this.usersService.create({
        name: 'Admin',
        email: 'admin@admin.com',
        phone: null,
        city: 'Chapecó',
        passwordHash,
        role: UserRole.PROVIDER,
      });
    } else if (!provider.city) {
      provider.city = 'Chapecó';
      await this.usersService.save(provider);
    }

    let client = await this.usersService.findByEmail('maria@test.com');
    if (!client) {
      const passwordHash = await bcrypt.hash('senha123', 10);
      client = await this.usersService.create({
        name: 'Maria Cliente',
        email: 'maria@test.com',
        phone: '49999999999',
        city: 'Chapecó',
        passwordHash,
        role: UserRole.CLIENT,
      });
    } else if (!client.city) {
      client.city = 'Chapecó';
      await this.usersService.save(client);
    }

    await this.seedProviderData(provider, client);
  }

  private async seedProviderData(provider: User, client: User) {
    const existingService = await this.servicesRepository.findOne({
      where: { providerId: provider.id, title: 'Instalação elétrica residencial' },
    });

    let service = existingService;
    if (!service) {
      service = await this.servicesRepository.save(
        this.servicesRepository.create({
          providerId: provider.id,
          title: 'Instalação elétrica residencial',
          description:
            'Instalação e manutenção de pontos elétricos, tomadas e interruptores em residências.',
          category: 'Elétrica',
          price: 120,
          active: true,
        }),
      );
    }

    const existingRequest = await this.requestsRepository.findOne({
      where: {
        providerId: provider.id,
        clientId: client.id,
        serviceId: service.id,
        status: RequestStatus.PENDING,
      },
    });

    if (!existingRequest) {
      const startsAt = new Date();
      startsAt.setDate(startsAt.getDate() + 3);
      startsAt.setHours(10, 0, 0, 0);
      const endsAt = new Date(startsAt);
      endsAt.setHours(12, 0, 0, 0);

      await this.requestsRepository.save(
        this.requestsRepository.create({
          clientId: client.id,
          providerId: provider.id,
          serviceId: service.id,
          startsAt,
          endsAt,
          status: RequestStatus.PENDING,
          notes: 'Troca de tomadas na sala e cozinha',
        }),
      );
    }
  }
}
