import { ExecutionContext, Injectable } from '@nestjs/common';

import type { AuthenticatedRequest } from '../decorators/current-user.decorator.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
@Injectable()
export class OptionalJwtAuthGuard extends JwtAuthGuard {
  override async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const auth = await this.authenticate(request);

    if (auth) {
      request.user = auth.user;
      request.session = auth.session;
    }

    return true;
  }
}
