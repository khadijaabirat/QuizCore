import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsMongoId, IsNotEmpty } from 'class-validator';

export class CreateInvitationDto {
  // L'id de la classe dans laquelle on invite
  @ApiProperty({ description: 'ID de la classe', example: '60d21b4667d0d8992e610c85' })
  @IsMongoId()
  @IsNotEmpty()
  classeId: string;

  // L'email d'un apprenant qui a DÉJÀ un compte
  @ApiProperty({ description: 'Email de l\'apprenant existant', example: 'apprenant@test.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
