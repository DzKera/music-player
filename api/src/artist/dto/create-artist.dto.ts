import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateArtistDto {
  @IsString({ message: 'Имя исполнителя должно быть строкой' })
  @IsNotEmpty({ message: 'Имя исполнителя обязательно' })
  @MaxLength(60, { message: 'Имя исполнителя не должно превышать 60 символов' })
  name: string;

  @IsString({ message: 'Информация должна быть строкой' })
  @IsNotEmpty({ message: 'Информация об исполнителе обязательна' })
  @MaxLength(250, { message: 'Информация не должна превышать 250 символов' })
  info: string;
}