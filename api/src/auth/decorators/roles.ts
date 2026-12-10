import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';

import type { UserRole } from '../../users/entities/user.entity.js';
import { JwtAuthGuard } from '../guard/jwt-auth.guard.js';
import { OptionalJwtAuthGuard } from '../guard/optional-jwt-auth.guard.js';
import { RolesGuard } from '../guard/roles.guard.js';
import { ROLES_KEY } from './roles.decorator.js';

export { ROLES_KEY };

export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

export const AdminOnly = () =>
  applyDecorators(Roles('admin'), UseGuards(JwtAuthGuard, RolesGuard));

export const Authenticated = () => UseGuards(JwtAuthGuard);

export const OptionalAuth = () => UseGuards(OptionalJwtAuthGuard);
