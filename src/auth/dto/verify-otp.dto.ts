import { IsPhoneNumber, IsString, Matches } from 'class-validator';

export class verifyOtpDto {
  @IsPhoneNumber()
  phone: string;

  @IsString()
  @Matches(/^\d{6}$/)
  otp: string;
}
