import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { argon2id, hash, verify } from 'argon2';

import { isUniqueViolation } from '../common/db-errors.js';
import {
  toUserResponse,
  UserResponse,
} from '../users/dto/user-response.dto.js';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from '../users/dto/login-user.dto.js';
import { RegisterDto } from './dto/registor-auth.dto.js';

export const ARGON_OPTIONS = {
  type: argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const;

@Injectable()
export class AuthService {
  private dummyHash?: Promise<string>;

  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<UserResponse> {
    const username = dto.username.trim().toLowerCase();

    if (await this.users.findByUsername(username)) {
      throw new ConflictException('Username уже занят');
    }

    const passwordHash = await hash(dto.password, ARGON_OPTIONS);

    try {
      const user = await this.users.create({
        username,
        passwordHash,
      });

      return toUserResponse(user);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('Username уже занят');
      }

      throw error;
    }
  }

  async login(dto: LoginDto): Promise<{ user: UserResponse; token: string }> {
    const username = dto.username.trim().toLowerCase();

    const user = await this.users.findByUsernameWithHash(username);

    if (!user) {
      await this.verifySafe(await this.getDummyHash(), dto.password);

      throw new UnauthorizedException('Неверный логин или пароль');
    }

    if (!(await this.verifySafe(user.passwordHash, dto.password))) {
      throw new UnauthorizedException('Неверный логин или пароль');
    }

    const token = await this.jwt.signAsync({
      sub: String(user.id),
    });

    return {
      user: toUserResponse(user),
      token,
    };
  }

  private getDummyHash(): Promise<string> {
    this.dummyHash ??= hash('dummy-password-for-timing', ARGON_OPTIONS);

    return this.dummyHash;
  }

  private async verifySafe(
    passwordHash: string,
    password: string,
  ): Promise<boolean> {
    try {
      return await verify(passwordHash, password);
    } catch {
      return false;
    }
  }
}
