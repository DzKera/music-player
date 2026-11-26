import { Transform } from 'class-transformer';
import {
  IsString,
  Length,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export const normalizeUsername = (value: unknown) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class RegisterDto {
  @Transform(({ value }) => normalizeUsername(value))
  @IsString()
  @Length(3, 32)
  @Matches(/^[a-z0-9_.-]+$/, {
    message: 'username может содержать только латиницу, цифры, "_", "." и "-"',
  })
  username: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;
}
