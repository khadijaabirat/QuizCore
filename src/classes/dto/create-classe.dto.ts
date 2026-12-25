import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateClasseDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;
}
