import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { isEmail } from 'class-validator';
import { RedisService } from '../../redis/redis.service.js';
import { randomInt, timingSafeEqual } from 'node:crypto';
import { SmsService } from './sms.service.js';
import { EmailService } from './email.service.js';
import { UsersService } from '../../users/users.service.js';
import { CreateOtpDto, VerifyOtpDto } from '../dto/otp.dto.js';

@Injectable()
export class OtpService {
  constructor(
    private readonly redisService: RedisService,
    private readonly smsService: SmsService,
    private readonly emailService: EmailService,
    private readonly usersService: UsersService,
  ) {}

  generateOtp(): string {
    return randomInt(100000, 1000000).toString();
  }

  // save in redis with ttl
  async storeOtp(userId: string, otp: string): Promise<string> {
    const key = `otp:${userId}`;
    return await this.redisService.setValue(key, otp, 300); // 5 min
  }

  // check if an unexpired OTP already exists for this user
  async checkOtpBeforeTTL(userId: string): Promise<void> {
    const ttl = await this.redisService.getTtl(`otp:${userId}`);
    if (ttl > 0) {
      throw new HttpException(
        {
          message: `An OTP was already sent. Please wait ${ttl} seconds before requesting a new one.`,
          retryAfter: ttl,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  // send Otp
  async sendOtp(options: {
    userId: string;
    channel: 'sms' | 'email' | null;
    to: string; // user.phone or user.email
  }): Promise<void | string> {
    await this.checkOtpBeforeTTL(options.userId);
    const otp = this.generateOtp();
    await this.storeOtp(options.userId, otp);
    if (options.channel === 'sms') {
      await this.smsService.sendSms(
        options.to,
        `Your verification code is ${otp}`,
      );
    } else if (options.channel === 'email') {
      await this.emailService.sendOtpEmail(options.to, otp);
    } else {
      return otp;
    }
  }

  async requestOtp(dto: CreateOtpDto) {
    const user = await this.usersService.findOne(dto.data);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const channel = isEmail(dto.data) ? 'email' : 'sms';
    const to = channel === 'email' ? user.email : user.phone;
    if (!to) {
      throw new BadRequestException(
        'No phone number is registered on this account',
      );
    }

    await this.checkOtpBeforeTTL(user.id);

    const otp = await this.sendOtp({
      userId: user.id,
      channel: null,
      to,
    });

    return {
      message: 'Verification code sent successfully',
      otp: otp,
      expiresIn: 300,
    };
  }

  async verifyOtp(dto: VerifyOtpDto): Promise<object> {
    const user = await this.usersService.findOne(dto.data);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const key = `otp:${user.id}`;
    const storedOtp = await this.redisService.getValue(key);
    if (
      !storedOtp ||
      storedOtp.length !== dto.otp.length ||
      !timingSafeEqual(Buffer.from(storedOtp), Buffer.from(dto.otp))
    ) {
      throw new BadRequestException('Invalid or expired OTP');
    }
    await this.redisService.delValue(key);
    return {
      message: 'Verification code verified successfully',
    };
  }

  async delValue(key: string) {
    return await this.redisService.delValue(key);
  }
}
