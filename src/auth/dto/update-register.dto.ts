import { PartialType } from '@nestjs/swagger';
import { RegisterDto } from './register.dto.js';

export class UpdateAuthDto extends PartialType(RegisterDto) {}