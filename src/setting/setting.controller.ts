import { Controller, Get } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '@nestjs/authentication';
import { CurrentLocale } from '@nestjs/i18n';
import { SettingService } from './setting.service.js';

@ApiTags('Setting')
@Controller('setting')
export class SettingController {
  constructor(private readonly settingService: SettingService) {}

  @Public()
  @Get('footer')
  getFooter(@CurrentLocale() locale: string) {
    return this.settingService.getFooter(locale);
  }
}
