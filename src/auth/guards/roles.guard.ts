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
    // 1) Lire les rôles demandés par @Roles(...) (si aucune route n'en met, on laisse passer)
    const roles = this.reflector.getAllAndOverride<UserRole[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!roles || roles.length === 0) {
      return true;
    }

    // 2) Lire le rôle de l'utilisateur connecté (mis par JwtAuthGuard)
    const request = context.switchToHttp().getRequest<{ user?: AuthUser }>();
    const role = request.user?.role;

    // 3) Si le rôle n'est pas autorisé -> 403
    if (!role || !roles.includes(role)) {
      throw new ForbiddenException('Accès réservé à : ' + roles.join(', '));
    }

    return true;
  }
}
