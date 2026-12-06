import { BadRequestException, Injectable } from '@nestjs/common';
import { RedisService } from '../redis/redis.service.js';
import { randomInt, timingSafeEqual } from 'node:crypto';
import { SmsService } from '../notification/sms.service.js';
import { EmailService } from '../notification/email.service.js';
type OtpPurpose = 'verify' | 'reset';

@Injectable()
export class OtpService {
  constructor(
    private readonly redisService: RedisService,
    private readonly smsService: SmsService,
    private readonly emailService: EmailService,
  ) {}
  generateOtp(): string {
    const code = randomInt(100000, 1000000).toString();
    return code;
  }
  // save in redis with ttl
  async storeOtp(
    type: string,
    data: number | string,
    otp: string,
  ): Promise<string> {
    const key = `otp:${type}:${data}`;
    return await this.redisService.setValue(key, otp, 300); //5 min
  }

  // send Otp
  async sendOtp(options: {
    userId: string;
    purpose: OtpPurpose;
    channel: 'sms' | 'email';
    to: string; // user.phone or user.email
  }): Promise<void> {
    const otp = this.generateOtp();
    await this.storeOtp(options.purpose, options.userId, otp);
    if (options.channel === 'sms') {
      await this.smsService.sendSms(
        options.to,
        `Your verification code is ${otp}`,
      );
    } else {
      await this.emailService.sendOtpEmail(options.to, otp);
    }
  }

  async verifyOtp(
    userId: string,
    purpose: OtpPurpose,
    otp: string,
  ): Promise<void> {
    const key = `otp:${purpose}:${userId}`;
    const storedOtp = await this.redisService.getValue(key);
    if (
      !storedOtp ||
      storedOtp.length !== otp.length ||
      !timingSafeEqual(Buffer.from(storedOtp), Buffer.from(otp))
    ) {
      throw new BadRequestException('Invalid or expired OTP');
    }
    await this.redisService.delValue(key);
  }
}
