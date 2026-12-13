import {
  IsBoolean,
  IsEmail,
  IsPhoneNumber,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { db } from '../../prisma/db.js';

export const UserRole = db.enums.public.Role.members;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export class CreateUserDto {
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

  @ValidateIf((_, value) => value !== null)
  @IsString()
  accountType?: string;
}

export class ClerkUserDto {
  @IsString()
  clerkUserId: string;

  @IsEmail()
  email: string;

  @IsString()
  name: string;

  @IsBoolean()
  isVerified: boolean;
}
