import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsIn } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ description: "Nom complet de l'utilisateur", example: 'Khadija Abirat' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Adresse e-mail unique', example: 'khadija@test.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'Mot de passe (sera haché)', example: '123456' })
  @IsNotEmpty()
  password: string;

  @ApiProperty({ description: 'Rôle', enum: ['formateur', 'apprenant'], example: 'formateur' })
  @IsIn(['formateur', 'apprenant'])
  role: 'formateur' | 'apprenant';
}