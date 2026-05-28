import { ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types';
import { AuthModule } from '../src/auth/auth.module';
import { JwtAuthGuard } from '../src/auth/guards/jwt-auth.guard';
import { PasswordResetToken } from '../src/auth/entities/password-reset-token.entity';
import { User } from '../src/auth/entities/user.entity';

describe('Auth (e2e)', () => {
  let app: App;
  let nestApp: { getHttpServer: () => App; close: () => Promise<void> };

  beforeAll(async () => {
    jest.setTimeout(30000);
    process.env.JWT_SECRET = 'e2e-test-secret-minimum-32-characters';
    process.env.NODE_ENV = 'development';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          entities: [User, PasswordResetToken],
          synchronize: true,
        }),
        AuthModule,
      ],
      providers: [{ provide: APP_GUARD, useClass: JwtAuthGuard }],
    }).compile();

    nestApp = moduleFixture.createNestApplication();
    nestApp.setGlobalPrefix('api');
    nestApp.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await nestApp.init();
    app = nestApp.getHttpServer() as App;
  });

  afterAll(async () => {
    if (nestApp) {
      await nestApp.close();
    }
  });

  it('register, login, me, forgot, reset, login again', async () => {
    const email = `user${Date.now()}@test.com`;
    const register = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email,
        password: 'senha12345',
        confirmPassword: 'senha12345',
        phone: '11999999999',
        role: 'client',
        acceptTerms: true,
      })
      .expect((res) => {
        expect(res.status).toBeGreaterThanOrEqual(200);
        expect(res.status).toBeLessThan(300);
      });

    const token = register.body.accessToken as string;
    expect(token).toBeDefined();

    await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.email).toBe(email);
      });

    await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'senha12345' })
      .expect((res) => {
        expect(res.status).toBeGreaterThanOrEqual(200);
        expect(res.status).toBeLessThan(300);
      });

    const forgot = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email })
      .expect((res) => {
        expect(res.status).toBeGreaterThanOrEqual(200);
        expect(res.status).toBeLessThan(300);
      });

    const resetToken = forgot.body.token as string;
    expect(resetToken).toBeDefined();

    await request(app)
      .post('/api/auth/reset-password')
      .send({
        token: resetToken,
        password: 'novaSenha99',
        confirmPassword: 'novaSenha99',
      })
      .expect((res) => {
        expect(res.status).toBeGreaterThanOrEqual(200);
        expect(res.status).toBeLessThan(300);
      });

    await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'novaSenha99' })
      .expect((res) => {
        expect(res.status).toBeGreaterThanOrEqual(200);
        expect(res.status).toBeLessThan(300);
      });
  });
});
