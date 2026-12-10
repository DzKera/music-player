import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { User } from '../../users/entities/user.entity.js';
import type { Session } from '../entities/session.entity.js';

export type AuthenticatedRequest = Request & { user: User; session: Session };

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): User =>
    ctx.switchToHttp().getRequest<AuthenticatedRequest>().user,
);

export const CurrentSession = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Session =>
    ctx.switchToHttp().getRequest<AuthenticatedRequest>().session,
);