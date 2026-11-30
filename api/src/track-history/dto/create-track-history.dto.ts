import { Type } from 'class-transformer';
import { IsInt, IsPositive, Max } from 'class-validator';

export class CreateTrackHistoryDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  @Max(2_147_483_647)
  trackId: number;
}
