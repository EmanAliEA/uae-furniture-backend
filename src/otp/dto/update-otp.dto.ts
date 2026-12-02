import { PartialType } from '@nestjs/swagger';
import { CreateOtpDto } from './create-otp.dto.js';

export class UpdateOtpDto extends PartialType(CreateOtpDto) {}
