import { IsEmail, IsMongoId, IsNotEmpty } from 'class-validator';

export class CreateInvitationDto {
  // L'id de la classe dans laquelle on invite
  @IsMongoId()
  @IsNotEmpty()
  classeId: string;

  // L'email d'un apprenant qui a DÉJÀ un compte
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
