import { Module } from '@nestjs/common';
import { OtpService } from './otp.service.js';
import { RedisModule } from '../redis/redis.module.js';
import { NotificationModule } from '../notification/notification.module.js';

@Module({
  providers: [OtpService],
  exports: [OtpService],
  imports: [RedisModule, NotificationModule],
})
export class OtpModule {}
