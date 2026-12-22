import { Module } from '@nestjs/common';
import { RedisModule } from '../redis/redis.module.js';
import { HomeController } from './controllers/home.controller.js';
import { HomeService } from './services/home.service.js';

@Module({
  imports: [RedisModule],
  controllers: [HomeController],
  providers: [HomeService],
})
export class HomeModule {}
