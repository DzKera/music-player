import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class CreateTrackHistoryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  trackId: number;
}
