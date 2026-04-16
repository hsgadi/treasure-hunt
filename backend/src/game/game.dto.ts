import { ArrayMaxSize, ArrayMinSize, IsArray, IsInt, IsString, Max, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class StartGameDto {
  @IsString()
  playerName: string;
}

export class PositionDto {
  @IsInt() @Min(0) @Max(4)
  row: number;

  @IsInt() @Min(0) @Max(4)
  col: number;
}

export class RevealDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(3)
  @ValidateNested({ each: true })
  @Type(() => PositionDto)
  positions: PositionDto[];
}
