import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateOtpDto } from './dto/create-otp.dto.js';
import { UpdateOtpDto } from './dto/update-otp.dto.js';
import { RedisService } from '../redis/redis.service.js';
import { RedisModule } from '../redis/redis.module.js';
import { randomInt, timingSafeEqual } from 'node:crypto';

@Injectable()
export class OtpService {
  constructor(private readonly redisService: RedisService) {}
   
  generateOtp():string{
    const code = randomInt(100000, 100000).toString();
    return code;
  }
  // save in redis with ttl
 async storeOtp(phone:string , otp:string):Promise<string>{
  const key = `otp:${phone}`;
    return await this.redisService.setValue(key, otp , 300); //5 min 
  }

  // send Otp
  async sendOtp(phone:string)
  {
    const otp = this.generateOtp()
    await this.storeOtp(phone, otp)
    
  }

  async verifyOtp(phone:string, otp:string):Promise<void>{
    const key = `otp:${phone}`;
    const storeOtp = await this.redisService.getValue(key)
    if(!storeOtp) throw new BadRequestException('Invalid or expired OTP')
    // check length first to avoid timing attack
    if(storeOtp.length !== otp.length || !timingSafeEqual(Buffer.from(storeOtp), Buffer.from(otp))){
      throw new BadRequestException('Invalid or expired OTP')
    }
     await this.redisService.delValue(key)
  }
  
}
