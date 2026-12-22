import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { RedisService } from '../redis/redis.service.js';

type SupportedLocale = 'ar' | 'en';

const FOOTER_KEYS = ['brand', 'socialLinks', 'contact', 'copyright'] as const;
const FOOTER_CACHE_TTL_SECONDS = 300; // 5 minutes
const FOOTER_CACHE_KEY_PREFIX = 'setting:footer:';

@Injectable()
export class SettingService {
  private readonly logger = new Logger(SettingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  private normalizeLocale(locale?: string): SupportedLocale {
    return locale?.toLowerCase().startsWith('ar') ? 'ar' : 'en';
  }

  async getFooter(rawLocale?: string) {
    const locale = this.normalizeLocale(rawLocale);
    const cacheKey = `${FOOTER_CACHE_KEY_PREFIX}${locale}`;

    try {
      const cached = await this.redis.getValue(cacheKey);
      if (cached) {
        return JSON.parse(cached) as Record<string, unknown>;
      }
    } catch (error) {
      this.logger.warn(
        `Footer cache read failed, falling back to DB: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    const rows = await this.prisma.orm.public.Setting.where((s) =>
      s.key.in([...FOOTER_KEYS]),
    ).all();

    const payload = Object.fromEntries(
      rows.map((row) => [row.key, locale === 'ar' ? row.valueAr : row.valueEn]),
    );

    try {
      await this.redis.setValue(
        cacheKey,
        JSON.stringify(payload),
        FOOTER_CACHE_TTL_SECONDS,
      );
    } catch (error) {
      this.logger.warn(
        `Footer cache write failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    return payload;
  }
}
