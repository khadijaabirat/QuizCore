import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ChoixDto } from './choix.dto.js';

// Le "type" d'une question ne change pas (qcm reste qcm, explain reste explain)
export class UpdateQuestionDto {
  @ApiProperty({ description: 'Nouvel énoncé', example: 'Nouvel énoncé', required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  enonce?: string;

  @ApiProperty({ description: 'Nouveau barème', example: 8, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  points?: number;

  @ApiProperty({ description: 'Nouvelles propositions (QCM)', type: [ChoixDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChoixDto)
  choix?: ChoixDto[];

  @ApiProperty({ description: 'Choix unique', example: true, required: false })
  @IsOptional()
  @IsBoolean()
  choixUnique?: boolean;

  @ApiProperty({ description: 'Consignes de correction', example: '2 pts par idée', required: false })
  @IsOptional()
  @IsString()
  consigneCorrection?: string;
}
