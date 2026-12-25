import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AttemptsService } from './attempts.service.js';
import { SubmitAttemptDto } from './dto/submit-attempt.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

@ApiTags('Attempts')
@ApiBearerAuth('access-token')
@Controller('attempts')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('apprenant')
export class AttemptsController {
  constructor(private readonly attemptsService: AttemptsService) {}

  // POST /attempts  { quizId, reponses: [{ questionId, valeur }] }
  @Post()
  @ApiOperation({ summary: 'Soumettre une tentative de quiz' })
  @ApiResponse({ status: 201, description: 'Tentative créée' })
  @ApiResponse({ status: 400, description: 'Données invalides ou quiz non publié' })
  @ApiResponse({ status: 403, description: 'Accès interdit (non membre de la classe)' })
  @ApiResponse({ status: 404, description: 'Quiz introuvable' })
  @ApiResponse({ status: 409, description: 'Déjà soumis ce quiz' })
  async submit(
    @Body() dto: SubmitAttemptDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.attemptsService.submit(dto, user);
  }

  // GET /attempts/mes-tentatives
  @Get('mes-tentatives')
  @ApiOperation({ summary: 'Lister mes tentatives' })
  @ApiResponse({ status: 200, description: 'Liste des tentatives' })
  async findMine(@CurrentUser() user: AuthUser) {
    return this.attemptsService.findMine(user);
  }
}
