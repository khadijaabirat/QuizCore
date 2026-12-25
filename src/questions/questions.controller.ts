import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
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
import { QuestionsService } from './questions.service.js';
import { CreateQuestionDto } from './dto/create-question.dto.js';
import { UpdateQuestionDto } from './dto/update-question.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { ParamsPipe } from '../common/params/params.pipe.js';

// Routes imbriquées sous le quiz, formateur propriétaire uniquement
@ApiTags('Questions')
@ApiBearerAuth('access-token')
@Controller('quizzes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('formateur')
@UsePipes(ParamsPipe)
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  // POST /quizzes/:quizId/questions
  @Post(':quizId/questions')
  @ApiOperation({ summary: 'Ajouter une question à un quiz (brouillon)' })
  @ApiParam({ name: 'quizId', description: 'ID du quiz' })
  @ApiResponse({ status: 201, description: 'Question créée' })
  @ApiResponse({ status: 400, description: 'Données invalides' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Quiz introuvable' })
  @ApiResponse({ status: 409, description: 'Quiz déjà publié/clôturé' })
  async create(
    @Param('quizId') quizId: string,
    @Body() dto: CreateQuestionDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.questionsService.create(quizId, dto, user);
  }

  // GET /quizzes/:quizId/questions
  @Get(':quizId/questions')
  @ApiOperation({ summary: 'Lister les questions d\'un quiz' })
  @ApiParam({ name: 'quizId', description: 'ID du quiz' })
  @ApiResponse({ status: 200, description: 'Liste des questions' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Quiz introuvable' })
  async findByQuiz(
    @Param('quizId') quizId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.questionsService.findByQuiz(quizId, user);
  }

  // PATCH /quizzes/:quizId/questions/:questionId
  @Patch(':quizId/questions/:questionId')
  @ApiOperation({ summary: 'Modifier une question (brouillon seulement)' })
  @ApiParam({ name: 'quizId', description: 'ID du quiz' })
  @ApiParam({ name: 'questionId', description: 'ID de la question' })
  @ApiResponse({ status: 200, description: 'Question modifiée' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Question introuvable' })
  @ApiResponse({ status: 409, description: 'Quiz déjà publié/clôturé' })
  async update(
    @Param('quizId') quizId: string,
    @Param('questionId') questionId: string,
    @Body() dto: UpdateQuestionDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.questionsService.update(quizId, questionId, dto, user);
  }

  // DELETE /quizzes/:quizId/questions/:questionId
  @Delete(':quizId/questions/:questionId')
  @ApiOperation({ summary: 'Supprimer une question (brouillon seulement)' })
  @ApiParam({ name: 'quizId', description: 'ID du quiz' })
  @ApiParam({ name: 'questionId', description: 'ID de la question' })
  @ApiResponse({ status: 200, description: 'Question supprimée' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Question introuvable' })
  @ApiResponse({ status: 409, description: 'Quiz déjà publié/clôturé' })
  async remove(
    @Param('quizId') quizId: string,
    @Param('questionId') questionId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.questionsService.remove(quizId, questionId, user);
  }
}
