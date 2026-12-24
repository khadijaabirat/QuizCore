import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  // Inscription : on délègue la création au UsersService
  async register(dto: CreateUserDto) {
    return this.usersService.createUser(dto);
  }
}
