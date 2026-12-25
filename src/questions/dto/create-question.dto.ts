import { ApiProperty } from '@nestjs/swagger';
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
  @ApiProperty({ description: 'Type de question', enum: ['qcm', 'explain'], example: 'qcm' })
  @IsIn(['qcm', 'explain'])
  type: 'qcm' | 'explain';

  @ApiProperty({ description: 'Énoncé de la question', example: 'Quelle est la capitale de la France ?' })
  @IsString()
  @IsNotEmpty()
  enonce: string;

  @ApiProperty({ description: 'Barème (points > 0)', example: 5 })
  @IsNumber()
  @Min(1)
  points: number;

  // QCM uniquement
  @ApiProperty({ description: 'Propositions (QCM uniquement)', type: [ChoixDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChoixDto)
  choix?: ChoixDto[];

  // QCM uniquement : true = exactement une bonne réponse
  @ApiProperty({ description: 'Choix unique (une seule bonne réponse)', example: true, required: false, default: false })
  @IsOptional()
  @IsBoolean()
  choixUnique?: boolean;

  // Explain uniquement
  @ApiProperty({ description: 'Consignes de correction (Explain uniquement)', example: '2 pts par idée clé', required: false })
  @IsOptional()
  @IsString()
  consigneCorrection?: string;
}
