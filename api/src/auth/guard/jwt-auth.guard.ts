import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import { UsersService } from '../../users/users.service.js';
import { SessionsService } from '../session.service.js';
import type { AuthenticatedRequest } from '../decorators/current-user.decorator.js';

interface JwtPayload {
  sub?: unknown;
  sid?: unknown;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly users: UsersService,
    private readonly sessions: SessionsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const token = this.readCookie(request.headers.cookie, 'access_token');

    if (!token) {
      throw new UnauthorizedException();
    }

    let payload: JwtPayload;

    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(token, {
        secret: this.config.getOrThrow<string>('JWT_SECRET'),
        algorithms: ['HS256'],
        issuer: this.config.getOrThrow<string>('JWT_ISSUER'),
        audience: this.config.getOrThrow<string>('JWT_AUDIENCE'),
      });
    } catch {
      throw new UnauthorizedException();
    }

    if (typeof payload.sub !== 'string' || typeof payload.sid !== 'string') {
      throw new UnauthorizedException();
    }

    const userId = Number(payload.sub);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      throw new UnauthorizedException();
    }
    const session = await this.sessions.find(payload.sid, userId);

    if (!session) {
      throw new UnauthorizedException();
    }

    const user = await this.users.findById(userId);

    if (!user) {
      throw new UnauthorizedException();
    }

    request.user = user;
    request.session = session;

    return true;
  }

  private readCookie(
    header: string | undefined,
    name: string,
  ): string | undefined {
    const item = header
      ?.split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${name}=`));

    if (!item) {
      return undefined;
    }

    try {
      return decodeURIComponent(item.slice(name.length + 1));
    } catch {
      return undefined;
    }
  }
}
