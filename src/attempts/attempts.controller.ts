import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AttemptsService } from './attempts.service.js';
import { SubmitAttemptDto } from './dto/submit-attempt.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

@Controller('attempts')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('apprenant')
export class AttemptsController {
  constructor(private readonly attemptsService: AttemptsService) {}

  // POST /attempts  { quizId, reponses: [{ questionId, valeur }] }
  @Post()
  async submit(
    @Body() dto: SubmitAttemptDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.attemptsService.submit(dto, user);
  }

  // GET /attempts/mes-tentatives
  @Get('mes-tentatives')
  async findMine(@CurrentUser() user: AuthUser) {
    return this.attemptsService.findMine(user);
  }
}
