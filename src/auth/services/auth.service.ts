import { ConflictException, Injectable } from '@nestjs/common';
import { RegisterDto } from '../dto/register.dto.js';
import { UsersService } from '../../users/users.service.js';
import { OtpService } from '../../otp/otp.service.js';
import { PasswordHasher } from '@nestjs/authentication';
@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService , private readonly otpService: OtpService , private readonly passwordHasher: PasswordHasher) {}
  async register(registerDto: RegisterDto) {
    // check if email or phone already exists
    const existingUser= await this.usersService.findOne(registerDto.phone,registerDto.email)
    if(existingUser){
        if (existingUser.email === registerDto.email) {
        throw new ConflictException('Email already exists');
      }
      if (existingUser.phone === registerDto.phone) {
        throw new ConflictException('Phone number already exists');
      }
    }
    //hash password
    registerDto.password = await this.passwordHasher.hash(registerDto.password);

    // create user with pending status till check otp 
    await this.usersService.create(registerDto)

    //send otp
    return 'This action adds a new auth';
  }

  login() {
    return `This action returns all auth`;
  }

  logOut() {
    return `This action returns a auth`;
  }

  changePassword() {
    return `This action updates a auth`;
  }

  resetPassword() {
    return `This action updates a auth`;
  }

  getProfile() {
    return `This action returns a auth`;
  }
}
