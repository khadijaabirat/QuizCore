import {
  IsArray,
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ChoixDto } from './choix.dto.js';

export class CreateQuestionDto {
  @IsIn(['qcm', 'explain'])
  type: 'qcm' | 'explain';

  @IsString()
  @IsNotEmpty()
  enonce: string;

  @IsNumber()
  @Min(1) // barème strictement positif
  points: number;

  // QCM uniquement (validé plus finement dans le service)
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChoixDto)
  choix?: ChoixDto[];

  // QCM uniquement : true = exactement une bonne réponse
  @IsOptional()
  @IsBoolean()
  choixUnique?: boolean;

  // Explain uniquement (facultatif)
  @IsOptional()
  @IsString()
  consigneCorrection?: string;
}
