import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { QuizzesService } from './quizzes.service.js';
import { CreateQuizDto } from './dto/create-quiz.dto.js';
import { UpdateQuizDto } from './dto/update-quiz.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

// Formateur connecté uniquement (un apprenant ne gère pas les quiz)
@Controller('quizzes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('formateur')
export class QuizzesController {
  constructor(private readonly quizzesService: QuizzesService) {}

  // POST /quizzes
  @Post()
  async create(@Body() dto: CreateQuizDto, @CurrentUser() user: AuthUser) {
    return this.quizzesService.create(dto, user);
  }

  // GET /quizzes (mes classes uniquement)
  @Get()
  async findMine(@CurrentUser() user: AuthUser) {
    return this.quizzesService.findMine(user);
  }

  // GET /quizzes/:id
  @Get(':id')
  async findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.quizzesService.findOneMine(id, user);
  }

  // PATCH /quizzes/:id (brouillon seulement)
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateQuizDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.quizzesService.updateMine(id, dto, user);
  }

  // PATCH /quizzes/:id/publier
  @Patch(':id/publier')
  async publier(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.quizzesService.publier(id, user);
  }

  // PATCH /quizzes/:id/cloturer
  @Patch(':id/cloturer')
  async cloturer(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.quizzesService.cloturer(id, user);
  }
}
