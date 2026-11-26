import type { User } from '../entities/user.entity.js';

export interface UserResponse {
  id: number;
  username: string;
  createdAt: Date;
}

export const toUserResponse = (user: User): UserResponse => ({
  id: user.id,
  username: user.username,
  createdAt: user.createdAt,
});
