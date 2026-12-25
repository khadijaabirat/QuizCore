import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { InvitationsService } from './invitations.service.js';
import { CreateInvitationDto } from './dto/create-invitation.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { ParamsPipe } from '../common/params/params.pipe.js';

@ApiTags('Invitations')
@ApiBearerAuth('access-token')
@Controller('invitations')
@UseGuards(JwtAuthGuard, RolesGuard)
@UsePipes(ParamsPipe)
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  // POST /invitations  (formateur uniquement : créer une invitation)
  @Post()
  @Roles('formateur')
  @ApiOperation({ summary: 'Créer une invitation interne' })
  @ApiResponse({ status: 201, description: 'Invitation créée' })
  @ApiResponse({ status: 400, description: 'Données invalides' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Classe ou apprenant introuvable' })
  @ApiResponse({ status: 409, description: 'Invitation déjà en attente ou apprenant déjà membre' })
  async create(
    @Body() dto: CreateInvitationDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.invitationsService.create(dto, user);
  }

  // POST /invitations/:id/accepter  (apprenant destinataire uniquement)
  @Post(':id/accepter')
  @Roles('apprenant')
  @ApiOperation({ summary: 'Accepter une invitation (s\'inscrire à la classe)' })
  @ApiParam({ name: 'id', description: 'ID de l\'invitation' })
  @ApiResponse({ status: 200, description: 'Invitation acceptée' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Invitation introuvable' })
  @ApiResponse({ status: 409, description: 'Déjà traitée ou déjà membre' })
  async accept(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.invitationsService.accept(id, user);
  }

  // POST /invitations/:id/refuser  (apprenant destinataire uniquement)
  @Post(':id/refuser')
  @Roles('apprenant')
  @ApiOperation({ summary: 'Refuser une invitation' })
  @ApiParam({ name: 'id', description: 'ID de l\'invitation' })
  @ApiResponse({ status: 200, description: 'Invitation refusée' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Invitation introuvable' })
  @ApiResponse({ status: 409, description: 'Déjà traitée' })
  async refuse(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.invitationsService.refuse(id, user);
  }

  // GET /invitations/envoyees  (formateur : invitations que j'ai envoyées)
  @Get('envoyees')
  @Roles('formateur')
  @ApiOperation({ summary: 'Lister les invitations envoyées (mes classes)' })
  @ApiResponse({ status: 200, description: 'Liste des invitations envoyées' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  async findEnvoyees(@CurrentUser() user: AuthUser) {
    return this.invitationsService.findEnvoyees(user);
  }

  // GET /invitations/recues  (apprenant : invitations que j'ai reçues)
  @Get('recues')
  @Roles('apprenant')
  @ApiOperation({ summary: 'Lister les invitations reçues' })
  @ApiResponse({ status: 200, description: 'Liste des invitations reçues' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  async findRecues(@CurrentUser() user: AuthUser) {
    return this.invitationsService.findRecues(user);
  }
}
