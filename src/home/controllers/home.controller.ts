import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '@nestjs/authentication';
import { CurrentLocale } from '@nestjs/i18n';
import { HomeService } from '../services/home.service.js';

@ApiTags('Home')
@Controller('home')
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  @Get()
  @Public()
  getHomePage(@CurrentLocale() locale: string) {
    return this.homeService.getHomePage(locale);
  }
}
