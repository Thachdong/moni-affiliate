import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { PinoLoggerService } from './modules/logger/pino-logger.service';

const env = process.env.NODE_ENV || 'development';
const isDevelopment = env === 'development';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Use Pino logger globally
  const pinoLogger = app.get(PinoLoggerService);
  app.useLogger(pinoLogger);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableCors({
    origin: isDevelopment ? '*' : process.env.FRONTEND_URL,
  });

  app.setGlobalPrefix('api');

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
