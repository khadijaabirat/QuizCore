import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateQuizDto {
  @ApiProperty({ description: 'Nouveau titre', example: 'Nouveau titre', required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  titre?: string;

  @ApiProperty({ description: 'Nouvelle description', example: 'Nouvelle description', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
