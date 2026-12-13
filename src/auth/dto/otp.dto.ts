import { IsNotEmpty, IsString } from 'class-validator';

export class CreateOtpDto {
  /** User's registered email address or phone number */
  @IsString()
  @IsNotEmpty()
  data: string;
}

export class VerifyOtpDto {
  @IsString()
  @IsNotEmpty()
  data: string;

  @IsString()
  @IsNotEmpty()
  otp: string;
}
