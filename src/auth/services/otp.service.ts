import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { isEmail } from 'class-validator';
import { RedisService } from '../../redis/redis.service.js';
import { randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { SmsService } from './sms.service.js';
import { EmailService } from './email.service.js';
import { UsersService } from '../../users/users.service.js';
import { CreateOtpDto, VerifyOtpDto } from '../dto/otp.dto.js';
import { I18nService } from '@nestjs/i18n';

@Injectable()
export class OtpService {
  constructor(
    private readonly redisService: RedisService,
    private readonly smsService: SmsService,
    private readonly emailService: EmailService,
    private readonly usersService: UsersService,
    private readonly i18n: I18nService,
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
          message: this.i18n.t('auth.OTP_WAIT', { args: { seconds: ttl } }),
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
      throw new NotFoundException(this.i18n.t('auth.USER_NOT_FOUND'));
    }

    const channel = isEmail(dto.data) ? 'email' : 'sms';
    const to = channel === 'email' ? user.email : user.phone;
    if (!to) {
      throw new BadRequestException(
        this.i18n.t('auth.NO_PHONE_NUMBER_REGISTERED'),
      );
    }

    await this.checkOtpBeforeTTL(user.id);

    const otp = await this.sendOtp({
      userId: user.id,
      channel: null,
      to,
    });

    return {
      message: this.i18n.t('auth.OTP_SENT_SUCCESSFULLY'),
      otp: otp,
      expiresIn: 300,
    };
  }

  async verifyOtp(dto: VerifyOtpDto): Promise<object> {
    const user = await this.usersService.findOne(dto.data);
    if (!user) {
      throw new NotFoundException(this.i18n.t('auth.USER_NOT_FOUND'));
    }

    const key = `otp:${user.id}`;
    const storedOtp = await this.redisService.getValue(key);
    if (
      !storedOtp ||
      storedOtp.length !== dto.otp.length ||
      !timingSafeEqual(Buffer.from(storedOtp), Buffer.from(dto.otp))
    ) {
      throw new BadRequestException(this.i18n.t('auth.OTP_EXPIRED_OR_INVALID'));
    }
    await this.redisService.delValue(key);

    const resetToken = randomBytes(32).toString('hex');
    await this.redisService.setValue(`reset:${resetToken}`, user.id, 600); // 10 min

    return {
      message: this.i18n.t('auth.OTP_VERIFIED'),
      resetToken,
    };
  }

  async consumeResetToken(resetToken: string): Promise<string> {
    const key = `reset:${resetToken}`;
    const userId = await this.redisService.getValue(key);
    if (!userId) {
      throw new BadRequestException(
        this.i18n.t('auth.INVALID_OR_EXPIRED_RESET_TOKEN'),
      );
    }
    await this.redisService.delValue(key);
    return userId;
  }

  async delValue(key: string) {
    return await this.redisService.delValue(key);
  }
}
