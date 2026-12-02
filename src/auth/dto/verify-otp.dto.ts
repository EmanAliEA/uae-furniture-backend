import { IsEmail, IsEnum, IsOptional, IsPhoneNumber, IsString, Matches, MaxLength, MinLength, ValidateIf } from "class-validator";
import { db } from "../../prisma/db.js";



export const UserRole = db.enums.public.Role.members;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export class verifyOtpDto {
  @IsPhoneNumber()
  phone:string 

  @IsString()
  @Matches(/^\d{6}$/)
  otp:string
}
