import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { hash, verify } from 'argon2';

import { isUniqueViolation } from '../common/db-errors.js';
import {
  toUserResponse,
  UserResponse,
} from '../users/dto/user-response.dto.js';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from '../users/dto/login-user.dto.js';
import { RegisterDto } from './dto/registor-auth.dto.js';
import { ARGON_OPTIONS } from './argon/argon.options.js';
import { SessionsService } from './session.service.js';

@Injectable()
export class AuthService {
  private dummyHash?: Promise<string>;

  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly sessions: SessionsService,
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
        role: 'user',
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

    const ttlSeconds = Number(this.config.getOrThrow('JWT_EXPIRES_IN_SECONDS'));
    const session = await this.sessions.create(user.id, ttlSeconds);

    const token = await this.jwt.signAsync({
      sub: String(user.id),
      sid: session.id,
    });

    return {
      user: toUserResponse(user),
      token,
    };
  }

  logout(sessionId: string): Promise<void> {
    return this.sessions.end(sessionId);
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
