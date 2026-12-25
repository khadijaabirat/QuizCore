import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsNotEmpty } from 'class-validator';

export class UpdateProfileDto {
  @ApiProperty({ description: 'Nouveau nom', example: 'Khadija Modifiée', required: false })
  @IsOptional()
  @IsNotEmpty()
  name?: string;
}
 