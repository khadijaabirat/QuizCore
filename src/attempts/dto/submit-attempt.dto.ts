import { IsArray, IsMongoId, IsNotEmpty, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ReponseDto {
  @IsMongoId()
  @IsNotEmpty()
  questionId: string;

  @IsNotEmpty()
  valeur: any; // string[] (QCM) | string (Explain)
}

export class SubmitAttemptDto {
  @IsMongoId()
  @IsNotEmpty()
  quizId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReponseDto)
  reponses: ReponseDto[];
}
