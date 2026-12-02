import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AuthService } from '../services/auth.service.js';
import { RegisterDto } from '../dto/register.dto.js';
import { UpdateAuthDto } from '../dto/update-register.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() createAuthDto: RegisterDto) {
    return this.authService.register(createAuthDto);
  }

  @Post()
  login() {
    return this.authService.login();
  }

  @Delete(':id')
  logOut(@Param('id') id: string) {
    return this.authService.logOut();
  }
}
