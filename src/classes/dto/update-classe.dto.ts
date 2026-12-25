import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsNotEmpty } from 'class-validator';

export class UpdateClasseDto {
  @ApiProperty({ description: 'Nouveau nom', example: 'Promo 2027', required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiProperty({ description: 'Nouvelle description', example: 'Nouvelle description', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
