import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../users/schemas/user.schema.js';
import { AuthUser } from './jwt-auth.guard.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
     const roles = this.reflector.getAllAndOverride<UserRole[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!roles || roles.length === 0) {
      return true;
    }

     const request = context.switchToHttp().getRequest<{ user?: AuthUser }>();
    const role = request.user?.role;

     if (!role || !roles.includes(role)) {
      throw new ForbiddenException('Accès réservé à : ' + roles.join(', '));
    }

    return true;
  }
}
