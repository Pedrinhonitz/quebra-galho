import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UserRole } from './entities/user.entity';
import { PasswordResetToken } from './entities/password-reset-token.entity';
import { User } from './entities/user.entity';

describe('AuthService', () => {
  let service: AuthService;
  const usersRepo = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
  };
  const resetRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
  };
  const jwtService = { signAsync: jest.fn().mockResolvedValue('token') };
  const config = {
    get: jest.fn((key: string, def?: string) => {
      if (key === 'NODE_ENV') return 'development';
      if (key === 'JWT_EXPIRES_IN') return '1d';
      if (key === 'JWT_REMEMBER_EXPIRES_IN') return '30d';
      return def;
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: usersRepo },
        {
          provide: getRepositoryToken(PasswordResetToken),
          useValue: resetRepo,
        },
        { provide: JwtService, useValue: jwtService },
        { provide: ConfigService, useValue: config },
      ],
    }).compile();
    service = module.get(AuthService);
  });

  it('register creates user and returns token', async () => {
    usersRepo.findOne.mockResolvedValue(null);
    const saved = {
      id: '1',
      name: 'João',
      email: 'a@b.com',
      phone: '11999999999',
      passwordHash: 'hash',
      role: UserRole.CLIENT,
      cep: null,
    };
    usersRepo.create.mockReturnValue(saved);
    usersRepo.save.mockResolvedValue(saved);
    const result = await service.register({
      name: 'João',
      email: 'a@b.com',
      password: 'senha12345',
      confirmPassword: 'senha12345',
      phone: '11999999999',
      role: UserRole.CLIENT,
      acceptTerms: true,
    });
    expect(result.accessToken).toBe('token');
    expect(result.user.email).toBe('a@b.com');
  });

  it('register throws on duplicate email', async () => {
    usersRepo.findOne.mockResolvedValue({ id: '1' });
    await expect(
      service.register({
        name: 'João',
        email: 'a@b.com',
        password: 'senha12345',
        confirmPassword: 'senha12345',
        phone: '11999999999',
        role: UserRole.CLIENT,
        acceptTerms: true,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('login returns token for valid credentials', async () => {
    const hash = await bcrypt.hash('senha12345', 12);
    usersRepo.findOne.mockResolvedValue({
      id: '1',
      email: 'a@b.com',
      passwordHash: hash,
      name: 'João',
      phone: '11',
      role: UserRole.CLIENT,
      cep: null,
    });
    const result = await service.login({
      email: 'a@b.com',
      password: 'senha12345',
    });
    expect(result.accessToken).toBe('token');
  });

  it('login throws for invalid credentials', async () => {
    usersRepo.findOne.mockResolvedValue(null);
    await expect(
      service.login({ email: 'a@b.com', password: 'x' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('forgotPassword returns token in development', async () => {
    usersRepo.findOne.mockResolvedValue({ id: '1', email: 'a@b.com' });
    resetRepo.create.mockImplementation((v) => v);
    resetRepo.save.mockResolvedValue({});
    const result = await service.forgotPassword({ email: 'a@b.com' });
    expect(result.token).toBeDefined();
  });
});
