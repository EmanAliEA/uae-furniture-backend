import { Controller, Get, Post, Body, Patch, Param, Delete, Header } from '@nestjs/common';
import { AuthService } from '../services/auth.service.js';
import { LoginDto, RegisterDto } from '../dto/register.dto.js';
import { ResetPassDto } from '../dto/reset-password.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

    /**
   * Register a new client and send OTP
   * @throws {400} Validation failed
   * @throws {409} Email or phone number already exists
   */
  @Post('register')
  register(@Body() createAuthDto: RegisterDto) {
    return this.authService.register(createAuthDto);
  }
/**
   * Sign in with email and password
   * @throws {401} Invalid password
   * @throws {404} User not found
   */
  @Post('login')
  login(@Body() loginDto:LoginDto) {
    return this.authService.login(loginDto);
  }

@Patch('change-password')
changePassword(){
  return this.authService.changePassword()
}
 /**
   * Reset password using OTP
   * @throws {400} Invalid or expired OTP
   * @throws {404} User not found
   * @returns {message: string, status: boolean}
   */
@Patch('reset-password')
resetPassword(@Body() data:ResetPassDto)
{
  return this.authService.resetPassword(data)
}  
/**
   * Send password-reset OTP to email or phone
   * @throws {404} User not found
   */
@Patch('forget-password')
forgetPassword(@Body('mail-phone') data:string){
  return this.authService.forgetPassword(data)
}

@Delete('logOut')
  logOut(@Param('id') id: string) {
    return this.authService.logOut();
  }
}
