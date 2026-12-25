import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsMongoId, IsNotEmpty, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ReponseDto {
  @ApiProperty({ description: 'ID de la question', example: '60d21b4667d0d8992e610c85' })
  @IsMongoId()
  @IsNotEmpty()
  questionId: string;

  @ApiProperty({ description: 'Réponse (texte ou tableau de textes pour QCM)', example: ['A', 'B'] })
  @IsNotEmpty()
  valeur: any; // string[] (QCM) | string (Explain)
}

export class SubmitAttemptDto {
  @ApiProperty({ description: 'ID du quiz', example: '60d21b4667d0d8992e610c85' })
  @IsMongoId()
  @IsNotEmpty()
  quizId: string;

  @ApiProperty({ description: 'Réponses aux questions', type: [ReponseDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReponseDto)
  reponses: ReponseDto[];
}
