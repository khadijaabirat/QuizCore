import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty } from 'class-validator';

export class CorrigerQcmDto {
  @ApiProperty({ description: 'ID de la tentative', example: '60d21b4667d0d8992e610c85' })
  @IsMongoId()
  @IsNotEmpty()
  attemptId: string;
}
