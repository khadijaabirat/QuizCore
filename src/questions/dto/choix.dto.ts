import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class ChoixDto {
  @IsString()
  @IsNotEmpty()
  texte: string;

  @IsOptional()
  @IsBoolean()
  correct?: boolean;
}
