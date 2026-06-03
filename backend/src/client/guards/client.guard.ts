import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { UserRole } from '../../users/user-role.enum';
import { User } from '../../users/entities/user.entity';

@Injectable()
export class ClientGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ user?: User }>();
    const user = request.user;
    if (!user || user.role !== UserRole.CLIENT) {
      throw new ForbiddenException('Acesso restrito a clientes');
    }
    return true;
  }
}
