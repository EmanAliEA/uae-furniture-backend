import {
  IsEmail,
  IsEnum,
  IsPhoneNumber,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
  IsBoolean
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

  @ValidateIf((_, value) => value !== UserRole.CLIENT)
  @IsEnum(UserRole)
  role?: UserRole;

  @ValidateIf((_, value) => value !== null)
  @IsString()
  accountType?: string;
}
