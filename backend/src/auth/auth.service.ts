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
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { PasswordResetToken } from './entities/password-reset-token.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { JwtPayload } from './strategies/jwt.strategy';

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type AuthUserView = {
  id: string;
  name: string;
  email: string;
  role: string;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    @InjectRepository(RefreshToken)
    private readonly refreshTokensRepository: Repository<RefreshToken>,
    @InjectRepository(PasswordResetToken)
    private readonly passwordResetRepository: Repository<PasswordResetToken>,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    const existing = await this.usersService.findByEmail(email);
    if (existing) {
      throw new ConflictException('E-mail já cadastrado');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({
      name: dto.name,
      email,
      phone: dto.phone,
      city: dto.city,
      passwordHash,
      role: dto.role,
    });
    return { user: this.toUserView(user) };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const message =
      'Se o e-mail estiver cadastrado, você receberá instruções para redefinir a senha.';
    const user = await this.usersService.findByEmail(dto.email.toLowerCase());
    if (!user) {
      return { message };
    }
    const rawToken = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await this.passwordResetRepository.save({
      userId: user.id,
      tokenHash: this.hashToken(rawToken),
      expiresAt,
      usedAt: null,
    });
    const origin = this.config.get<string>(
      'FRONTEND_ORIGIN',
      'http://localhost:3000',
    );
    const resetUrl = `${origin}/redefinir-senha?token=${rawToken}`;
    return { message, resetUrl };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const tokenHash = this.hashToken(dto.token);
    const stored = await this.passwordResetRepository.findOne({
      where: { tokenHash },
      relations: ['user'],
    });
    if (!stored || stored.usedAt || stored.expiresAt < new Date()) {
      throw new BadRequestException('Link de redefinição inválido ou expirado');
    }
    const user = stored.user ?? (await this.usersService.findById(stored.userId));
    if (!user) {
      throw new BadRequestException('Link de redefinição inválido ou expirado');
    }
    user.passwordHash = await bcrypt.hash(dto.password, 10);
    await this.usersService.save(user);
    stored.usedAt = new Date();
    await this.passwordResetRepository.save(stored);
    return { success: true };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email.toLowerCase());
    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Credenciais inválidas');
    }
    const tokens = await this.issueTokens(user);
    return {
      ...tokens,
      user: this.toUserView(user),
    };
  }

  async refresh(refreshToken: string) {
    const tokenHash = this.hashToken(refreshToken);
    const stored = await this.refreshTokensRepository.findOne({
      where: { tokenHash },
      relations: ['user'],
    });
    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token inválido');
    }
    await this.refreshTokensRepository.delete(stored.id);
    const user = stored.user ?? (await this.usersService.findById(stored.userId));
    if (!user) {
      throw new UnauthorizedException('Refresh token inválido');
    }
    return this.issueTokens(user);
  }

  async logout(refreshToken: string) {
    const tokenHash = this.hashToken(refreshToken);
    await this.refreshTokensRepository.delete({ tokenHash });
  }

  toUserView(user: User): AuthUserView {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }

  private async issueTokens(user: User): Promise<AuthTokens> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.config.get<string>('JWT_SECRET'),
      expiresIn: this.config.get<string>('JWT_ACCESS_EXPIRES_IN', '15m'),
    });
    const refreshToken = randomBytes(48).toString('hex');
    const expiresIn = this.config.get<string>('JWT_REFRESH_EXPIRES_IN', '7d');
    const expiresAt = this.addDuration(new Date(), expiresIn);
    await this.refreshTokensRepository.save({
      tokenHash: this.hashToken(refreshToken),
      userId: user.id,
      expiresAt,
    });
    return { accessToken, refreshToken };
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private addDuration(from: Date, duration: string): Date {
    const match = duration.match(/^(\d+)([smhd])$/);
    if (!match) {
      return new Date(from.getTime() + 7 * 24 * 60 * 60 * 1000);
    }
    const amount = parseInt(match[1], 10);
    const unit = match[2];
    const ms =
      unit === 's'
        ? amount * 1000
        : unit === 'm'
          ? amount * 60 * 1000
          : unit === 'h'
            ? amount * 60 * 60 * 1000
            : amount * 24 * 60 * 60 * 1000;
    return new Date(from.getTime() + ms);
  }
}
