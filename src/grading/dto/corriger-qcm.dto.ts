import { IsMongoId, IsNotEmpty } from 'class-validator';

export class CorrigerQcmDto {
  @IsMongoId()
  @IsNotEmpty()
  attemptId: string;
}
