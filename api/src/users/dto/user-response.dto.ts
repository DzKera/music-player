import type { User, UserRole } from '../entities/user.entity.js';

export interface UserResponse {
  id: number;
  username: string;
  role: UserRole;
  createdAt: Date;
}

export const toUserResponse = (user: User): UserResponse => ({
  id: user.id,
  username: user.username,
  role: user.role,
  createdAt: user.createdAt,
});
