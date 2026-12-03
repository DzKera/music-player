import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateAlbumDto {
  @IsString({ message: 'Название альбома должно быть строкой' })
  @IsNotEmpty({ message: 'Название альбома обязательно' })
  @MaxLength(60, {
    message: 'Название альбома не должно превышать 60 символов',
  })
  name: string;

  @Type(() => Number)
  @IsInt({ message: 'ID исполнителя должен быть целым числом' })
  @Min(1, { message: 'ID исполнителя должен быть больше 0' })
  artistId: number;

  @Type(() => Number)
  @IsInt({ message: 'Год должен быть целым числом' })
  @Min(1900, { message: 'Год не может быть меньше 1900' })
  @Max(2100, { message: 'Год не может быть больше 2100' })
  year: number;
}
