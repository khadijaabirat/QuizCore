import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { GradingService } from './grading.service.js';
import { CorrigerQcmDto } from './dto/corriger-qcm.dto.js';
import { NoterExplainDto } from './dto/noter-explain.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

// Le formateur consulte et corrige les tentatives de SES classes
@Controller('grading')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('formateur')
export class GradingController {
  constructor(private readonly gradingService: GradingService) {}

  // PATCH /grading/attempts/:id/corriger-qcm
  @Patch('attempts/:id/corriger-qcm')
  async corrigerQcm(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.gradingService.corrigerQcm(id, user);
  }

  // GET /grading/attempts/:id/resultat : détail des résultats par question
  @Get('attempts/:id/resultat')
  async getResultat(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.gradingService.getResultat(id, user);
  }

  // QUIZ-49 : PATCH /grading/attempts/:attemptId/questions/:questionId/noter-explain
  @Patch('attempts/:attemptId/questions/:questionId/noter-explain')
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
