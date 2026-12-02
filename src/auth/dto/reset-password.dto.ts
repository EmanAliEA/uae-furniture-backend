import { IsString, Length, MinLength, MaxLength } from 'class-validator';

export class ResetPassDto {
  @IsString()
  data: string; // email or phone

  @IsString()
  @Length(6, 6)
  otp: string;

  @IsString()
  @MinLength(8)
  @MaxLength(18)
  newPassword: string;
}