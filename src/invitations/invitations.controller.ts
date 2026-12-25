import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { InvitationsService } from './invitations.service.js';
import { CreateInvitationDto } from './dto/create-invitation.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

// Seul un formateur connecté peut envoyer des invitations
@Controller('invitations')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('formateur')
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  // POST /invitations  { classeId, email }
  @Post()
  async create(
    @Body() dto: CreateInvitationDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.invitationsService.create(dto, user);
  }
}
