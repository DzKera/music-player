import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { normalizeUsername } from '../../auth/dto/registor-auth.dto.js';

export class LoginDto {
  @Transform(({ value }) => normalizeUsername(value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  username: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  password: string;
}
