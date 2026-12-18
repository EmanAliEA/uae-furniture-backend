import {
  IsEmail,
  IsBoolean,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
export class RegisterDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(18)
  password: string;

  @IsString()
  @IsPhoneNumber()
  phone: string;

  @IsString()
  accountType: string;
}

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(18)
  password: string;

  @IsOptional()
  @IsBoolean()
  rememberMe?: boolean = false;
}

export class ResetPassDto {
  @IsString()
  data: string; // email or phone

  @IsString()
  otp: string;

  @IsString()
  @MinLength(8)
  @MaxLength(18)
  newPassword: string;

  @IsString()
  @MinLength(8)
  @MaxLength(18)
  confirmPassword: string;
}
