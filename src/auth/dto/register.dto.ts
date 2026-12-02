import { IsEmail, IsBoolean,IsEnum, IsOptional, IsPhoneNumber, IsString, MaxLength, MinLength, ValidateIf } from "class-validator";
import { db } from "../../prisma/db.js";



export const UserRole = db.enums.public.Role.members;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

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
}