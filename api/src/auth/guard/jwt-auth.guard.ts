import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import { UsersService } from '../../users/users.service.js';
import type { User } from '../../users/entities/user.entity.js';
import { SessionsService } from '../session.service.js';
import type { Session } from '../entities/session.entity.js';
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
    const auth = await this.authenticate(request);

    if (!auth) {
      throw new UnauthorizedException();
    }

    request.user = auth.user;
    request.session = auth.session;

    return true;
  }

  protected async authenticate(
    request: AuthenticatedRequest,
  ): Promise<{ user: User; session: Session } | null> {
    const token = this.readCookie(request.headers.cookie, 'access_token');

    if (!token) {
      return null;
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
      return null;
    }

    if (typeof payload.sub !== 'string' || typeof payload.sid !== 'string') {
      return null;
    }

    const userId = Number(payload.sub);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      return null;
    }

    const session = await this.sessions.find(payload.sid, userId);

    if (!session) {
      return null;
    }

    const user = await this.users.findById(userId);

    if (!user) {
      return null;
    }

    return { user, session };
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
