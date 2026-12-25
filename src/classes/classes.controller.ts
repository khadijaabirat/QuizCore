import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ClassesService } from './classes.service.js';
import { CreateClasseDto } from './dto/create-classe.dto.js';
import { UpdateClasseDto } from './dto/update-classe.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

// Toutes les routes : formateur connecté uniquement (QUIZ-19/20)
@Controller('classes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('formateur')
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  // POST /classes
  @Post()
  async create(
    @Body() dto: CreateClasseDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.classesService.create(dto, user);
  }

  // GET /classes  (mes classes uniquement)
  @Get()
  async findMine(@CurrentUser() user: AuthUser) {
    return this.classesService.findMine(user);
  }

  // GET /classes/:id
  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.classesService.findOneMine(id, user);
  }

  // PATCH /classes/:id
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateClasseDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.classesService.updateMine(id, dto, user);
  }
}
