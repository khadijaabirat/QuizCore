import { IsOptional, IsString, IsNotEmpty } from 'class-validator';

export class UpdateClasseDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
