import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsString, Min, Max } from 'class-validator';

export class NoterExplainDto {
  @ApiProperty({ description: 'ID de la tentative', example: '60d21b4667d0d8992e610c85' })
  @IsMongoId()
  @IsNotEmpty()
  attemptId: string;

  @ApiProperty({ description: 'ID de la question Explain', example: '60d21b4667d0d8992e610c86' })
  @IsMongoId()
  @IsNotEmpty()
  questionId: string;

  @ApiProperty({ description: 'Note attribuée (0..barème)', example: 4 })
  @IsNumber()
  @Min(0)
  pointsObtenus: number;

  @ApiProperty({ description: 'Commentaire du formateur', example: 'Bonne analyse', required: false })
  @IsOptional()
  @IsString()
  commentaire?: string;
}
