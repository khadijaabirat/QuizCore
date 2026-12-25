import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { QuestionsService } from './questions.service.js';
import { CreateQuestionDto } from './dto/create-question.dto.js';
import { UpdateQuestionDto } from './dto/update-question.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

// Routes imbriquées sous le quiz, formateur propriétaire uniquement
@Controller('quizzes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('formateur')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  // POST /quizzes/:quizId/questions
  @Post(':quizId/questions')
  async create(
    @Param('quizId') quizId: string,
    @Body() dto: CreateQuestionDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.questionsService.create(quizId, dto, user);
  }

  // GET /quizzes/:quizId/questions
  @Get(':quizId/questions')
  async findByQuiz(
    @Param('quizId') quizId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.questionsService.findByQuiz(quizId, user);
  }

  // PATCH /quizzes/:quizId/questions/:questionId
  @Patch(':quizId/questions/:questionId')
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
  async remove(
    @Param('quizId') quizId: string,
    @Param('questionId') questionId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.questionsService.remove(quizId, questionId, user);
  }
}
