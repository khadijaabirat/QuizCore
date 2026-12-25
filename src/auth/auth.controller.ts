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
import { AuthService } from './auth.service.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import type { AuthUser } from './guards/jwt-auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';
import { Roles } from './decorators/roles.decorator.js';
import { CurrentUser } from './decorators/current-user.decorator.js';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // POST /auth/register  (public)
  @Post('register')
  @ApiOperation({ summary: 'Inscription d\'un nouvel utilisateur' })
  @ApiResponse({ status: 201, description: 'Utilisateur créé' })
  @ApiResponse({ status: 400, description: 'Données invalides' })
  @ApiResponse({ status: 409, description: 'Email déjà utilisé' })
  async register(@Body() dto: CreateUserDto) {
    return this.authService.register(dto);
  }

  // POST /auth/login  (public)
  @Post('login')
  @ApiOperation({ summary: 'Connexion et obtention d\'un token JWT' })
  @ApiResponse({ status: 200, description: 'Token JWT retourné' })
  @ApiResponse({ status: 401, description: 'Email ou mot de passe incorrect' })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  // GET /auth/profile  (protégé : token JWT obligatoire)
  @Get('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('formateur', 'apprenant')
  @ApiOperation({ summary: 'Récupérer mon profil (connecté)' })
  @ApiBearerAuth('access-token')
  @ApiResponse({ status: 200, description: 'Profil de l\'utilisateur connecté' })
  @ApiResponse({ status: 401, description: 'Non authentifié' })
  async profile(@CurrentUser() user: AuthUser) {
    return this.authService.getProfile(user.id);
  }
}
