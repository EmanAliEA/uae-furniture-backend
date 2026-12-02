import { Module } from '@nestjs/common';
import { AuthService } from '../services/auth.service.js';
import { AuthController } from '../controllers/auth.controller.js';
import { UsersModule } from '../../users/users.module.js';
import { OtpModule } from '../../otp/otp.module.js';
import { PasswordHasher } from '@nestjs/authentication';
@Module({
  controllers: [AuthController],
  providers: [AuthService, { provide: PasswordHasher, useValue: new PasswordHasher() }],
  imports:[UsersModule, OtpModule]
})
export class AuthModule {}
