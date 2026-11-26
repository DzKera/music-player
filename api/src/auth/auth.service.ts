import { ConflictException, Injectable } from '@nestjs/common';
import { argon2id, hash } from 'argon2';
import { isUniqueViolation } from '../common/db-errors.js';
import {
  toUserResponse,
  UserResponse,
} from '../users/dto/user-response.dto.js';
import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/registor-auth.dto.js';

export const ARGON_OPTIONS = {
  type: argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const;

@Injectable()
export class AuthService {
  constructor(private readonly users: UsersService) {}

  async register(dto: RegisterDto): Promise<UserResponse> {
    const username = dto.username.trim().toLowerCase();

    if (await this.users.findByUsername(username)) {
      throw new ConflictException('Username уже занят');
    }

    const passwordHash = await hash(dto.password, ARGON_OPTIONS);

    try {
      return toUserResponse(
        await this.users.create({ username, passwordHash }),
      );
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('Username уже занят');
      }
      throw error;
    }
  }
}
