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
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  enonce?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  points?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChoixDto)
  choix?: ChoixDto[];

  @IsOptional()
  @IsBoolean()
  choixUnique?: boolean;

  @IsOptional()
  @IsString()
  consigneCorrection?: string;
}
