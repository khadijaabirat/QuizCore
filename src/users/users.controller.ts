import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

// Toutes les routes de ce controller exigent un token JWT valide (QUIZ-19/20)
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // GET /users/:id  (un apprenant ne peut voir que lui-même, voir le service)
  @Get(':id')
  @Roles('formateur', 'apprenant')
  async getUser(
    @Param('id') id: string,
    @CurrentUser() currentUser: AuthUser,
  ) {
    return this.usersService.getUserForCurrentUser(id, currentUser);
  }

  // PATCH /users/me  (modifier mon propre profil)
  @Patch('me')
  @Roles('formateur', 'apprenant')
  async updateMe(
    @CurrentUser() currentUser: AuthUser,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateMyProfile(currentUser, dto);
  }
}
