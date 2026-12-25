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
import { ClassesService } from './classes.service.js';
import { CreateClasseDto } from './dto/create-classe.dto.js';
import { UpdateClasseDto } from './dto/update-classe.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { ParamsPipe } from '../common/params/params.pipe.js';

// Toutes les routes : formateur connecté uniquement (QUIZ-19/20)
@ApiTags('Classes')
@ApiBearerAuth('access-token')
@Controller('classes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('formateur')
@UsePipes(ParamsPipe)
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  // POST /classes
  @Post()
  @ApiOperation({ summary: 'Créer une classe' })
  @ApiResponse({ status: 201, description: 'Classe créée' })
  @ApiResponse({ status: 400, description: 'Données invalides' })
  async create(
    @Body() dto: CreateClasseDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.classesService.create(dto, user);
  }

  // GET /classes  (mes classes uniquement)
  @Get()
  @ApiOperation({ summary: 'Lister mes classes' })
  @ApiResponse({ status: 200, description: 'Liste des classes' })
  async findMine(@CurrentUser() user: AuthUser) {
    return this.classesService.findMine(user);
  }

  // GET /classes/:id
  @Get(':id')
  @ApiOperation({ summary: 'Récupérer une classe par son ID' })
  @ApiParam({ name: 'id', description: 'ID de la classe' })
  @ApiResponse({ status: 200, description: 'Classe trouvée' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Classe introuvable' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.classesService.findOneMine(id, user);
  }

  // PATCH /classes/:id
  @Patch(':id')
  @ApiOperation({ summary: 'Modifier une classe (nom/description)' })
  @ApiParam({ name: 'id', description: 'ID de la classe' })
  @ApiResponse({ status: 200, description: 'Classe modifiée' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  @ApiResponse({ status: 404, description: 'Classe introuvable' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateClasseDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.classesService.updateMine(id, dto, user);
  }
}
