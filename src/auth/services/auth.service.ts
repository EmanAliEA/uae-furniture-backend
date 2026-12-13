import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto, RegisterDto, ResetPassDto } from '../dto/auth.dto.js';
import { UsersService } from '../../users/users.service.js';
import { OtpService } from './otp.service.js';
import { PasswordHasher, TokenService } from '@nestjs/authentication';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly otpService: OtpService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}

  SHORT_SESSION_MS = 24 * 60 * 60 * 1000; // 24h when rememberMe is false

  async register(registerDto: RegisterDto) {
    // check if email or phone already exists
    const existingUser = await this.usersService.findOne(
      registerDto.email ?? registerDto.phone,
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
    return 'User created successfully';
  }

  async login(data: LoginDto) {
    // check if user exists and password correct and user verified
    const user = await this.usersService.findCredentials(data.email);
    const isPasswordValid = await this.passwordHasher.verify(
      data.password,
      user?.password ?? undefined,
    );
    if (!isPasswordValid || !user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const rememberMe = Boolean(data.rememberMe);
    // returns { accessToken, expiresIn, refreshToken }
    const tokens = await this.tokenService.issue(user.id, {
      method: 'password',
      claims: {
        rememberMe,
        signedInAt: Date.now(),
      },
    });

    return {
      ...tokens,
      rememberMe, // tells frontend whether to persist in localStorage vs sessionStorage
    };
  }

  async issueClerkTokens(userId: string) {
    const tokens = await this.tokenService.issue(userId, {
      method: 'clerk',
      claims: {
        rememberMe: true,
        signedInAt: Date.now(),
      },
    });
    return {
      ...tokens,
      rememberMe: true,
    };
  }

  async refresh(refreshToken: string) {
    return await this.tokenService.refresh(refreshToken, {
      claims: (current) => {
        const signedInAt = Number(current.signedInAt ?? 0);
        if (
          !current.rememberMe &&
          Date.now() - signedInAt > this.SHORT_SESSION_MS
        ) {
          throw new UnauthorizedException(
            'Session expired, please sign in again',
          );
        }
        return current;
      },
    });
  }

  async resetPassword(dto: ResetPassDto) {
    //check user exists
    const user = await this.usersService.findOne(dto.data);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    // then generate new password and hash it && update it
    await this.usersService.update(user.id, {
      password: await this.passwordHasher.hash(dto.newPassword),
    });
    // login after reset password and return token
    return await this.login({ email: dto.data, password: dto.newPassword });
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
      channel: data.includes('@') ? 'email' : 'sms',
      to: data,
    });

    return {
      message: 'Verification code sent successfully',
      expiresIn: 300, // seconds (handy so the frontend can show a 5-minute timer)
    };
  }
}
