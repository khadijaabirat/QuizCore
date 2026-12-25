import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class ChoixDto {
  @ApiProperty({ description: 'Texte de la proposition', example: 'Réponse A' })
  @IsString()
  @IsNotEmpty()
  texte: string;

  @ApiProperty({ description: 'Est-ce une bonne réponse ?', example: true, required: false, default: false })
  @IsOptional()
  @IsBoolean()
  correct?: boolean;
}
