import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/modules/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { OtpModule } from './auth/modules/otp.module.js';
import { RedisModule } from './redis/redis.module.js';
import { AuthenticationModule } from '@nestjs/authentication';
import { RateLimitModule } from './common/rate-limit.module.js';
import { ClerkClientProvider } from './auth/providers/clerk-client.provider.js';
import { join } from 'node:path';
import { HeaderLocaleResolver, I18nModule, JsonI18nLoader } from '@nestjs/i18n';
import { HomeModule } from './home/home.module.js';
import { StorageModule, LocalDisk } from '@nestjs/storage';
import { MediaModule } from './media/media.module.js';
import { SettingModule } from './setting/setting.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'uae-furniture-backend',
    }),
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    OtpModule,
    RedisModule,
    MediaModule,
    SettingModule,
    RateLimitModule,
    HomeModule,
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        accessToken: {
          key: config.getOrThrow<string>('JWT_SECRET'),
          ttl: '15m',
        },
        // Set `refreshToken: false` if you want access tokens only; otherwise
        // TokenService issues rotating refresh tokens too (use a Redis store in prod).
        allowInMemoryStorage: true,
      }),
    }),
    I18nModule.forRoot({
      defaultLocale: 'en',
      supportedLocales: ['en', 'ar'],
      loader: new JsonI18nLoader({
        path: join(import.meta.dirname, 'i18n'),
      }),
      resolvers: [new HeaderLocaleResolver('lang')],
    }),
    StorageModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        default: config.get<string>('STORAGE_DISK') ?? 'local',
        disks: {
          // Local disk for development
          local: new LocalDisk({
            root: './uploads',
            publicUrl: `${config.get<string>('APP_URL') ?? 'http://localhost:3000'}/uploads`,
          }),
          // S3 or Cloudflare R2 for production (same API!)
          // ...(config.get('S3_BUCKET')
          //   ? {
          //       s3: new S3Disk({
          //         region: config.getOrThrow<string>('S3_REGION'),
          //         bucket: config.getOrThrow<string>('S3_BUCKET'),
          //         endpoint: config.get<string>('S3_ENDPOINT'), // for Cloudflare R2
          //         credentials: {
          //           accessKeyId: config.getOrThrow<string>('S3_ACCESS_KEY_ID'),
          //           secretAccessKey: config.getOrThrow<string>(
          //             'S3_SECRET_ACCESS_KEY',
          //           ),
          //         },
          //       }),
          //     }
          //   : {}),
        },
      }),
    }),
  ],
  controllers: [AppController],
  providers: [AppService, ClerkClientProvider],
})
export class AppModule {}
