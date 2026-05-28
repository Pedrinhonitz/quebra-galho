import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { Repository } from 'typeorm';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { PasswordResetToken } from './entities/password-reset-token.entity';
import { User } from './entities/user.entity';

export type SafeUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  cep: string | null;
};

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(PasswordResetToken)
    private resetTokensRepository: Repository<PasswordResetToken>,
    private jwtService: JwtService,
    private config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    if (!dto.acceptTerms) {
      throw new BadRequestException('terms must be accepted');
    }
    const existing = await this.usersRepository.findOne({
      where: { email: dto.email.toLowerCase() },
    });
    if (existing) {
      throw new ConflictException('email already registered');
    }
    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = this.usersRepository.create({
      name: dto.name,
      email: dto.email.toLowerCase(),
      phone: dto.phone,
      passwordHash,
      role: dto.role,
      cep: dto.cep ?? null,
    });
    const saved = await this.usersRepository.save(user);
    const accessToken = await this.signToken(saved, false);
    return { accessToken, user: this.toSafeUser(saved) };
  }

  async login(dto: LoginDto) {
    const user = await this.usersRepository.findOne({
      where: { email: dto.email.toLowerCase() },
    });
    if (!user) {
      throw new UnauthorizedException('invalid credentials');
    }
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('invalid credentials');
    }
    const accessToken = await this.signToken(user, dto.rememberMe === true);
    return { accessToken, user: this.toSafeUser(user) };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.usersRepository.findOne({
      where: { email: dto.email.toLowerCase() },
    });
    let token: string | undefined;
    if (user) {
      token = randomBytes(32).toString('base64url');
      const tokenHash = this.hashToken(token);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await this.resetTokensRepository.save(
        this.resetTokensRepository.create({
          userId: user.id,
          tokenHash,
          expiresAt,
          usedAt: null,
        }),
      );
    }
    const response: { message: string; token?: string } = {
      message:
        'If the email is registered, you will receive recovery instructions.',
    };
    if (this.config.get<string>('NODE_ENV') !== 'production' && token) {
      response.token = token;
    }
    return response;
  }

  async resetPassword(dto: ResetPasswordDto) {
    const tokenHash = this.hashToken(dto.token);
    const record = await this.resetTokensRepository.findOne({
      where: { tokenHash },
      relations: ['user'],
    });
    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw new BadRequestException('invalid or expired token');
    }
    const passwordHash = await bcrypt.hash(dto.password, 12);
    await this.usersRepository.update(record.userId, { passwordHash });
    record.usedAt = new Date();
    await this.resetTokensRepository.save(record);
    return { message: 'password updated successfully' };
  }

  async findById(id: string) {
    return this.usersRepository.findOne({ where: { id } });
  }

  toSafeUser(user: User): SafeUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      cep: user.cep,
    };
  }

  private async signToken(user: User, remember: boolean) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const expiresIn = (remember
      ? this.config.get<string>('JWT_REMEMBER_EXPIRES_IN', '30d')
      : this.config.get<string>('JWT_EXPIRES_IN', '1d')) as `${number}d`;
    return this.jwtService.signAsync(payload, { expiresIn });
  }

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }
}
