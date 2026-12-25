import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class LoginDto {
  @ApiProperty({ description: 'Adresse e-mail', example: 'khadija@test.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'Mot de passe', example: '123456' })
  @IsNotEmpty()
  password: string;
}
