import { Module } from '@nestjs/common';
import { SettingController } from './setting.controller.js';
import { SettingService } from './setting.service.js';
import { RedisService } from '../redis/redis.service.js';

@Module({
  controllers: [SettingController],
  providers: [SettingService, RedisService],
})
export class SettingModule {}
