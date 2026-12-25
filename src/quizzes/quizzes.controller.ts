import {
  Body,
  Controller,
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
import { QuizzesService } from './quizzes.service.js';
import { CreateQuizDto } from './dto/create-quiz.dto.js';
import { UpdateQuizDto } from './dto/update-quiz.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { ParamsPipe } from '../common/params/params.pipe.js';

// Formateur connecté uniquement (un apprenant ne gère pas les quiz)
@ApiTags('Quizzes')
@ApiBearerAuth('access-token')
@Controller('quizzes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('formateur')
@UsePipes(ParamsPipe)
export class QuizzesController {
  constructor(private readonly quizzesService: QuizzesService) {}

  // POST /quizzes
  @Post()
  @ApiOperation({ summary: 'Créer un quiz (brouillon)' })
  @ApiResponse({ status: 201, description: 'Quiz créé' })
  @ApiResponse({ status: 400, description: 'Données invalides' })
  async create(@Body() dto: CreateQuizDto, @CurrentUser() user: AuthUser) {
    return this.quizzesService.create(dto, user);
  }

  // GET /quizzes (mes classes uniquement)
  @Get()
  @ApiOperation({ summary: 'Lister mes quiz' })
  @ApiResponse({ status: 200, description: 'Liste des quiz' })
  async findMine(@CurrentUser() user: AuthUser) {
    return this.quizzesService.findMine(user);
  }

  // GET /quizzes/:id
  @Get(':id')
  @ApiOperation({ summary: 'Récupérer un quiz par son ID' })
  @ApiParam({ name: 'id', description: 'ID du quiz' })
  @ApiResponse({ status: 200, description: 'Quiz trouvé' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Quiz introuvable' })
  async findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.quizzesService.findOneMine(id, user);
  }

  // PATCH /quizzes/:id (brouillon seulement)
  @Patch(':id')
  @ApiOperation({ summary: 'Modifier un quiz (brouillon seulement)' })
  @ApiParam({ name: 'id', description: 'ID du quiz' })
  @ApiResponse({ status: 200, description: 'Quiz modifié' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Quiz introuvable' })
  @ApiResponse({ status: 409, description: 'Quiz déjà publié/clôturé' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateQuizDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.quizzesService.updateMine(id, dto, user);
  }

  // PATCH /quizzes/:id/publier
  @Patch(':id/publier')
  @ApiOperation({ summary: 'Publier un quiz (brouillon → publie)' })
  @ApiParam({ name: 'id', description: 'ID du quiz' })
  @ApiResponse({ status: 200, description: 'Quiz publié' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Quiz introuvable' })
  @ApiResponse({ status: 409, description: 'Quiz pas en brouillon ou sans question' })
  async publier(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.quizzesService.publier(id, user);
  }

  // PATCH /quizzes/:id/cloturer
  @Patch(':id/cloturer')
  @ApiOperation({ summary: 'Clôturer un quiz (définitif)' })
  @ApiParam({ name: 'id', description: 'ID du quiz' })
  @ApiResponse({ status: 200, description: 'Quiz clôturé' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Quiz introuvable' })
  @ApiResponse({ status: 409, description: 'Quiz déjà clôturé' })
  async cloturer(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.quizzesService.cloturer(id, user);
  }
}
