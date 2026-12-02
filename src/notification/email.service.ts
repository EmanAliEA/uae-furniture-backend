import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class EmailService {
    // for logging 
    private readonly logger = new Logger(EmailService.name);
    // for read environment variables 
    constructor(private readonly config: ConfigService) {}
    async sendOtpEmail(to: string, body: string): Promise<void> {
    
  }
}
