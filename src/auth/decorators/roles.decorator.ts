import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../users/schemas/user.schema.js';

// Usage : @Roles('formateur')  ou  @Roles('formateur', 'apprenant')
export const Roles = (...roles: UserRole[]) => SetMetadata('roles', roles);
