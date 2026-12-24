import { IsOptional, IsNotEmpty } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()        
  @IsNotEmpty()
  name?: string;
}
 