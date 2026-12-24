import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from './schemas/user.schema.js';
import { CreateUserDto } from './dto/create-user.dto.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
  ) {}

  // 1) On cherche si l'email existe déjà
  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }

  // 2) On crée l'utilisateur (mot de passe haché)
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

    // 3) On ne renvoie JAMAIS le mot de passe
    const result = user.toObject() as unknown as Record<string, unknown>;
    delete result.password;
    return result;
  }
}
