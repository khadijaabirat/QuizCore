import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  // Inscription (QUIZ-16)
  async register(dto: CreateUserDto) {
    return this.usersService.createUser(dto);
  }

  // Connexion (QUIZ-17)
  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    const ok = await bcrypt.compare(dto.password, user.password);
    if (!ok) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    const payload = { sub: user._id.toString(), email: user.email, role: user.role };
    const token = await this.jwtService.signAsync(payload);

    const result = user.toObject() as unknown as Record<string, unknown>;
    delete result.password;

    return { access_token: token, user: result };
  }

  // Profil (QUIZ-17) : on lit le token "Bearer ..."
  async getProfileFromToken(authHeader: string | undefined) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token manquant');
    }

    const token = authHeader.replace('Bearer ', '');

    let payload: { sub: string };
    try {
      payload = await this.jwtService.verifyAsync<{ sub: string }>(token);
    } catch {
      throw new UnauthorizedException('Token invalide');
    }

    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('Utilisateur introuvable');
    }

    const result = user.toObject() as unknown as Record<string, unknown>;
    delete result.password;
    return result;
  }
}
