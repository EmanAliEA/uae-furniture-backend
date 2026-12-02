import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  app.useGlobalPipes(new ValidationPipe({ 
      whitelist: true,            // strips properties not defined in the DTO
      forbidNonWhitelisted: true, // throws 400 if extra properties are sent
      transform: true,            // auto-converts payloads to DTO class instances 
      }))
  app.enableCors()
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
