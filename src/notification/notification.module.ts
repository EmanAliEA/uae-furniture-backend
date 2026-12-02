import { Module } from '@nestjs/common';
import { SmsService } from './sms.service.js';

@Module({
    exports:[SmsService],
    providers:[SmsService]
})
export class SmsModule {}
