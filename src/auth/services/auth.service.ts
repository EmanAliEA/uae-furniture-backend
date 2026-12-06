import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto, RegisterDto } from '../dto/register.dto.js';
import { UsersService } from '../../users/users.service.js';
import { OtpService } from '../../otp/otp.service.js';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { ResetPassDto } from '../dto/reset-password.dto.js';
@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly otpService: OtpService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}
  async register(registerDto: RegisterDto) {
    // check if email or phone already exists
    const existingUser = await this.usersService.findOne(
      registerDto.phone || registerDto.email,
    );
    if (existingUser) {
      if (existingUser.email === registerDto.email) {
        throw new ConflictException('Email already exists');
      }
      if (existingUser.phone === registerDto.phone) {
        throw new ConflictException('Phone number already exists');
      }
    }
    //hash password
    registerDto.password = await this.passwordHasher.hash(registerDto.password);

    //send otp or not
    // create user with pending status till check otp
    await this.usersService.create(registerDto);
    // after creating account , he will login or not
    return 'This action adds a new auth';
  }

  async login(data: LoginDto) {
    // check if user exists and password correct and user verified
    const user = await this.usersService.findCredentials(data.email);
    const isPasswordValid = await this.passwordHasher.verify(
      data.password,
      user?.password,
    );
    if (!isPasswordValid || !user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    // returns { accessToken, expiresIn, refreshToken }
    return { token: await this.tokenService.issue(user.id) };
  }

  logOut() {
    return `This action returns a auth`;
  }

  changePassword() {
    return `This action updates a auth`;
  }

  async resetPassword(dto: ResetPassDto) {
    //check user exists
    const user = await this.usersService.findOne(dto.data);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    // check otp
    await this.otpService.verifyOtp(user.id, 'reset', dto.otp);
    // then generate new password and hash it && update it
    await this.usersService.update(user.id, {
      password: await this.passwordHasher.hash(dto.newPassword),
    });
    // login after reset password and return token
    return { message: 'Password reset successfully' };
  }

  async forgetPassword(data: string) {
    // data -> email / phone
    // check if user exists
    const existingUser = await this.usersService.findOne(data);
    if (!existingUser) {
      throw new NotFoundException('User not found');
    }
    // send otp
    await this.otpService.sendOtp({
      userId: existingUser.id,
      purpose: 'reset',
      channel: data.includes('@') ? 'email' : 'sms',
      to: data,
    });

    return {
      message: 'Verification code sent successfully',
      expiresIn: 300, // seconds (handy so the frontend can show a 5-minute timer)
    };
  }

  getProfile() {
    return `This action returns a auth`;
  }
}
