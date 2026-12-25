import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { HydratedDocument, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from './schemas/user.schema.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import type { AuthUser } from '../auth/guards/jwt-auth.guard.js';
import {
  assertCanViewUser,
  assertIsOwner,
} from '../common/ownership/ownership.util.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
  ) {}

  async findByEmail(email: string): Promise<HydratedDocument<User> | null> {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async findById(id: string): Promise<HydratedDocument<User> | null> {
    return this.userModel.findById(id).exec();
  }

  async createUser(dto: CreateUserDto) {
    const email = dto.email.toLowerCase();

    const dejaExistant = await this.findByEmail(email);
    if (dejaExistant) {
      throw new ConflictException('Cet email est déjà utilisé');
    }

    const motDePasseHash = await bcrypt.hash(dto.password, 10);

    const user = await this.userModel.create({
      name: dto.name,
      email,
      password: motDePasseHash,
      role: dto.role,
    });

    const result = user.toObject() as unknown as Record<string, unknown>;
    delete result.password;
    return result;
  }

  // QUIZ-20 : voir un utilisateur seulement si on en a le droit
  async getUserForCurrentUser(targetId: string, currentUser: AuthUser) {
    assertCanViewUser(targetId, currentUser);

    const user = await this.findById(targetId);
    if (!user) {
      throw new NotFoundException('Utilisateur introuvable');
    }

    const result = user.toObject() as unknown as Record<string, unknown>;
    delete result.password;
    return result;
  }

  // QUIZ-20 : modifier UNIQUEMENT son propre profil
  async updateMyProfile(currentUser: AuthUser, dto: UpdateProfileDto) {
    // Le propriétaire du profil = l'utilisateur connecté lui-même
    assertIsOwner(currentUser.id, currentUser);

    const user = await this.findById(currentUser.id);
    if (!user) {
      throw new NotFoundException('Utilisateur introuvable');
    }

    if (dto.name !== undefined) {
      user.name = dto.name;
    }
    await user.save();

    const result = user.toObject() as unknown as Record<string, unknown>;
    delete result.password;
    return result;
  }
}
