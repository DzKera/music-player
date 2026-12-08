import {
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  Min,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateTrackDto {
  @IsString({ message: 'Название должно быть строкой' })
  @IsNotEmpty({ message: 'Название обязательно' })
  @MaxLength(60, { message: 'Название не должно превышать 60 символов' })
  name: string;

  @IsOptional()
  @IsString({ message: 'Длительность должна быть строкой' })
  @Matches(/^\d{1,2}:[0-5]\d$/, {
    message: 'Длительность должна быть в формате 2:21',
  })
  duration?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Номер композиции должен быть числом' })
  @Min(1, { message: 'Номер композиции должен быть больше 0' })
  number?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  youtubeUrl?: string;

  @IsInt({ message: 'ID альбома должен быть числом' })
  @Min(1, { message: 'ID альбома должен быть больше 0' })
  @Type(() => Number)
  albumId: number;
}
