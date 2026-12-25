import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { InvitationsService } from './invitations.service.js';
import { CreateInvitationDto } from './dto/create-invitation.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

@Controller('invitations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  // POST /invitations  (formateur uniquement : créer une invitation)
  @Post()
  @Roles('formateur')
  async create(
    @Body() dto: CreateInvitationDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.invitationsService.create(dto, user);
  }

  // POST /invitations/:id/accepter  (apprenant destinataire uniquement)
  @Post(':id/accepter')
  @Roles('apprenant')
  async accept(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.invitationsService.accept(id, user);
  }

  // POST /invitations/:id/refuser  (apprenant destinataire uniquement)
  @Post(':id/refuser')
  @Roles('apprenant')
  async refuse(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.invitationsService.refuse(id, user);
  }

  // GET /invitations/envoyees  (formateur : invitations que j'ai envoyées)
  @Get('envoyees')
  @Roles('formateur')
  async findEnvoyees(@CurrentUser() user: AuthUser) {
    return this.invitationsService.findEnvoyees(user);
  }

  // GET /invitations/recues  (apprenant : invitations que j'ai reçues)
  @Get('recues')
  @Roles('apprenant')
  async findRecues(@CurrentUser() user: AuthUser) {
    return this.invitationsService.findRecues(user);
  }
}
