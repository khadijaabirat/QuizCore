import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateQuizDto {
  @ApiProperty({ description: 'Titre du quiz', example: 'Mathématiques - Évaluation 1' })
  @IsString()
  @IsNotEmpty()
  titre: string;

  @ApiProperty({ description: 'Description optionnelle', example: 'Quiz sur les fractions', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  // La classe de ce quiz (elle doit appartenir au formateur connecté)
  @ApiProperty({ description: 'ID de la classe', example: '60d21b4667d0d8992e610c85' })
  @IsMongoId()
  @IsNotEmpty()
  classeId: string;
}
