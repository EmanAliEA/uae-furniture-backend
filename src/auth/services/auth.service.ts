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
import { I18nService } from '@nestjs/i18n';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly otpService: OtpService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
    private readonly i18n: I18nService,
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
      throw new ConflictException(this.i18n.t('auth.EMAIL_ALREADY_EXISTS'));
    }
    if (existingByPhone) {
      throw new ConflictException(this.i18n.t('auth.PHONE_ALREADY_EXISTS'));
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
        throw new ConflictException(this.i18n.t('auth.USER_ALREADY_EXISTS'));
      }
      throw error;
    }
    // after creating account , he will login or not
    return this.i18n.t('auth.USER_CREATED');
  }

  async login(data: LoginDto) {
    // check if user exists and password correct and user verified
    const user = await this.usersService.findCredentials(data.email);
    if (!user) {
      throw new NotFoundException(this.i18n.t('auth.USER_NOT_FOUND'));
    }
    const isPasswordValid = await this.passwordHasher.verify(
      data.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException(this.i18n.t('auth.INVALID_CREDENTIALS'));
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
    // check passwords match first so a typo doesn't consume the reset token
    if (dto.newPassword !== dto.confirmPassword) {
      throw new BadRequestException(this.i18n.t('auth.PASSWORDS_DO_NOT_MATCH'));
    }

    // verify & consume one-time resetToken from Redis
    const userId = await this.otpService.consumeResetToken(dto.resetToken);

    // hash new password & update user
    await this.usersService.update(userId, {
      password: await this.passwordHasher.hash(dto.newPassword),
    });

    return {
      message: this.i18n.t('auth.PASSWORD_RESET_SUCCESSFULLY'),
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
