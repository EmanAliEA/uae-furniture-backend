import {
  BadRequestException,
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

  private isUniqueViolation(error: unknown): boolean {
    if (!error || typeof error !== 'object') return false;
    const err = error as { code?: unknown; cause?: { code?: unknown } };
    return err.code === '23505' || err.cause?.code === '23505';
  }

  async register(registerDto: RegisterDto) {
    // check if email or phone already exists
    const [existingByEmail, existingByPhone] = await Promise.all([
      this.usersService.findOne(registerDto.email),
      registerDto.phone
        ? this.usersService.findOne(registerDto.phone)
        : Promise.resolve(null),
    ]);
    if (existingByEmail) {
      throw new ConflictException('Email already exists');
    }
    if (existingByPhone) {
      throw new ConflictException('Phone number already exists');
    }
    //hash password
    const hashedPassword = await this.passwordHasher.hash(registerDto.password);

    //send otp or not
    // create user with pending status till check otp
    try {
      await this.usersService.create({
        ...registerDto,
        password: hashedPassword,
      });
    } catch (error: unknown) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException('Email or phone number already exists');
      }
      throw error;
    }
    // after creating account , he will login or not
    return 'User created successfully';
  }

  async login(data: LoginDto) {
    // check if user exists and password correct and user verified
    const user = await this.usersService.findCredentials(data.email);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const isPasswordValid = await this.passwordHasher.verify(
      data.password,
      user.password,
    );
    if (!isPasswordValid) {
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

    // verify otp by userId
    await this.otpService.verifyOtp({
      data: user.id,
      otp: dto.otp,
    });

    // after verify otp, del it from redis
    await this.otpService.delValue(user.id);

    // check newPassword  == confirm Password
    if (dto.newPassword !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    // then generate new password and hash it && update it
    await this.usersService.update(user.id, {
      password: await this.passwordHasher.hash(dto.newPassword),
    });

    return {
      message: 'Password reset successfully',
    };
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
