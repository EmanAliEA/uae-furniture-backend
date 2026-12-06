import {
  Controller,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthService } from '../services/auth.service.js';
import { LoginDto, RegisterDto } from '../dto/register.dto.js';
import { ResetPassDto } from '../dto/reset-password.dto.js';
import { Public } from '@nestjs/authentication';
import { Throttle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * @throws {400} Validation failed
   * @throws {409} Email or phone number already exists
   */
  @Public() // skip guard authentication
  @Throttle({ default: { limit: 3, ttl: 60_000 } }) // max 3 attempts per minute per IP
  @Post('register')
  register(@Body() createAuthDto: RegisterDto) {
    return this.authService.register(createAuthDto);
  }

  /**
   * @throws {401} Invalid password
   * @throws {404} User not found
   */
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } }) // max 5 attempts per minute per IP
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Patch('change-password')
  changePassword() {
    return this.authService.changePassword();
  }
  /**
   * @throws {400} Invalid or expired OTP
   * @throws {404} User not found
   * @returns {message: string, status: boolean}
   */
  @Public()
  @Throttle({ default: { limit: 3, ttl: 60_000 } }) // max 3 attempts per minute per IP
  @Patch('reset-password')
  resetPassword(@Body() data: ResetPassDto) {
    return this.authService.resetPassword(data);
  }
  /**
   * @throws {200}
   * @throws {404} User not found
   */
  @Public()
  @Throttle({ default: { limit: 3, ttl: 60_000 } }) // max 3 attempts per minute per IP
  @Patch('forget-password')
  forgetPassword(@Body('mail-phone') data: string) {
    return this.authService.forgetPassword(data);
  }

  @Post('logOut')
  logOut(@Param('id') id: string) {
    return this.authService.logOut();
  }
}
