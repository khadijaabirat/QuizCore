import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateQuizDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  titre?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
