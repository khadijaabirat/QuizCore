import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { ParamsPipe } from '../common/params/params.pipe.js';

// Toutes les routes de ce controller exigent un token JWT valide (QUIZ-19/20)
@ApiTags('Users')
@ApiBearerAuth('access-token')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@UsePipes(ParamsPipe)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // GET /users/:id  (un apprenant ne peut voir que lui-même, voir le service)
  @Get(':id')
  @Roles('formateur', 'apprenant')
  @ApiOperation({ summary: 'Récupérer un utilisateur par son ID' })
  @ApiParam({ name: 'id', description: 'ID de l\'utilisateur' })
  @ApiResponse({ status: 200, description: 'Utilisateur trouvé' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Utilisateur introuvable' })
  async getUser(
    @Param('id') id: string,
    @CurrentUser() currentUser: AuthUser,
  ) {
    return this.usersService.getUserForCurrentUser(id, currentUser);
  }

  // PATCH /users/me  (modifier mon propre profil)
  @Patch('me')
  @Roles('formateur', 'apprenant')
  @ApiOperation({ summary: 'Modifier mon propre profil' })
  @ApiResponse({ status: 200, description: 'Profil mis à jour' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Utilisateur introuvable' })
  async updateMe(
    @CurrentUser() currentUser: AuthUser,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateMyProfile(currentUser, dto);
  }
}
