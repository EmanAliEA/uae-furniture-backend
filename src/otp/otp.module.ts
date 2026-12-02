import { Module } from '@nestjs/common';
import { OtpService } from './otp.service.js';
import { RedisModule } from '../redis/redis.module.js';

@Module({
  providers: [OtpService],
  exports:[OtpService],
  imports:[RedisModule]
})
export class OtpModule {}
