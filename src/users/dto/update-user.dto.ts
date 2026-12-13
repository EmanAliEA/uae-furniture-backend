import { PartialType } from '@nestjs/swagger';
import { CreateUserDto, ClerkUserDto } from './create-user.dto.js';

export class UpdateUserDto extends PartialType(CreateUserDto) {}
export class UpdateClerkUserDto extends PartialType(ClerkUserDto) {}
