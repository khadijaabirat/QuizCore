import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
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
import { GradingService } from './grading.service.js';
import { CorrigerQcmDto } from './dto/corriger-qcm.dto.js';
import { NoterExplainDto } from './dto/noter-explain.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { ParamsPipe } from '../common/params/params.pipe.js';

// Le formateur consulte et corrige les tentatives de SES classes
@ApiTags('Grading')
@ApiBearerAuth('access-token')
@Controller('grading')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('formateur')
@UsePipes(ParamsPipe)
export class GradingController {
  constructor(private readonly gradingService: GradingService) {}

  // PATCH /grading/attempts/:id/corriger-qcm
  @Patch('attempts/:id/corriger-qcm')
  @ApiOperation({ summary: 'Corriger automatiquement les QCM d\'une tentative' })
  @ApiParam({ name: 'id', description: 'ID de la tentative' })
  @ApiResponse({ status: 200, description: 'QCM corrigés' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Tentative introuvable' })
  async corrigerQcm(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.gradingService.corrigerQcm(id, user);
  }

  // GET /grading/attempts/:id/resultat : détail des résultats par question
  @Get('attempts/:id/resultat')
  @ApiOperation({ summary: 'Détail des résultats par question d\'une tentative' })
  @ApiParam({ name: 'id', description: 'ID de la tentative' })
  @ApiResponse({ status: 200, description: 'Résultats de la tentative' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Tentative introuvable' })
  async getResultat(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.gradingService.getResultat(id, user);
  }

  // QUIZ-49 : PATCH /grading/attempts/:attemptId/questions/:questionId/noter-explain
  @Patch('attempts/:attemptId/questions/:questionId/noter-explain')
  @ApiOperation({ summary: 'Noter une réponse Explain (formateur)' })
  @ApiParam({ name: 'attemptId', description: 'ID de la tentative' })
  @ApiParam({ name: 'questionId', description: 'ID de la question Explain' })
  @ApiResponse({ status: 200, description: 'Question notée' })
  @ApiResponse({ status: 400, description: 'Note invalide' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Tentative ou question introuvable' })
  async noterExplain(
    @Param('attemptId') attemptId: string,
    @Param('questionId') questionId: string,
    @Body() dto: NoterExplainDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.gradingService.noterExplain(
      attemptId,
      questionId,
      dto.pointsObtenus,
      dto.commentaire,
      user,
    );
  }
}
