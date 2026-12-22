import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { RedisService } from '../../redis/redis.service.js';

export type SupportedLocale = 'en' | 'ar';

const HOME_CACHE_TTL_SECONDS = 300;
const HOME_CACHE_KEY_PREFIX = 'home:page:';

@Injectable()
export class HomeService {
  private readonly logger = new Logger(HomeService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  private normalizeLocale(locale?: string): SupportedLocale {
    return locale?.toLowerCase().startsWith('ar') ? 'ar' : 'en';
  }

  async getHomePage(rawLocale?: string) {
    const locale = this.normalizeLocale(rawLocale);
    const cacheKey = `${HOME_CACHE_KEY_PREFIX}${locale}`;

    try {
      const cached = await this.redis.getValue(cacheKey);
      if (cached) {
        return JSON.parse(cached) as Record<string, unknown>;
      }
    } catch (error) {
      this.logger.warn(
        `Home cache read failed, falling back to DB: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    const rows = await this.prisma.orm.public.HomeContent.all();

    const payload = Object.fromEntries(
      rows.map((row) => [row.key, locale === 'ar' ? row.valueAr : row.valueEn]),
    );

    try {
      await this.redis.setValue(
        cacheKey,
        JSON.stringify(payload),
        HOME_CACHE_TTL_SECONDS,
      );
    } catch (error) {
      this.logger.warn(
        `Home cache write failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    return payload;
  }
}
