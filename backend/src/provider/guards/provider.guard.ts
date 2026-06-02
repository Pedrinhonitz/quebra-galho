import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { UserRole } from '../../users/user-role.enum';
import { User } from '../../users/entities/user.entity';

@Injectable()
export class ProviderGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ user?: User }>();
    const user = request.user;
    if (!user || user.role !== UserRole.PROVIDER) {
      throw new ForbiddenException('Acesso restrito a prestadores');
    }
    return true;
  }
}
