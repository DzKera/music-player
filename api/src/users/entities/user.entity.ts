import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';

export type UserRole = 'user' | 'admin';
export const USER_ROLES: UserRole[] = ['user', 'admin'];

@Entity('users')
@Unique('UQ_users_username', ['username'])
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 32 })
  username: string;

  @Column({ type: 'varchar', length: 300, select: false })
  passwordHash: string;
  
  @Column({ type: 'enum', enum: USER_ROLES, default: 'user' })
  role: UserRole;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
}
