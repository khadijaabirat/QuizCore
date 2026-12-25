import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateClasseDto {
  @ApiProperty({ description: 'Nom de la classe', example: 'Promo 2026' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Description optionnelle', example: 'Classe de mathématiques', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
