import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsString, Min, Max } from 'class-validator';

export class NoterExplainDto {
  @IsMongoId()
  @IsNotEmpty()
  attemptId: string;

  @IsMongoId()
  @IsNotEmpty()
  questionId: string;

  @IsNumber()
  @Min(0)
  pointsObtenus: number;

  @IsOptional()
  @IsString()
  commentaire?: string;
}
