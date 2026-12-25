import { IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateQuizDto {
  @IsString()
  @IsNotEmpty()
  titre: string;

  @IsOptional()
  @IsString()
  description?: string;

  // La classe de ce quiz (elle doit appartenir au formateur connecté)
  @IsMongoId()
  @IsNotEmpty()
  classeId: string;
}
