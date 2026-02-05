import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { PinoLoggerService } from './modules/logger/pino-logger.service';
import { SentryInterceptor } from './modules/sentry/sentry.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import cookieParser from 'cookie-parser';

const env = process.env.NODE_ENV || 'development';
const isDevelopment = env === 'development';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Use Pino logger globally
  const pinoLogger = app.get(PinoLoggerService);
  app.useLogger(pinoLogger);

  // Use Sentry interceptor for error tracking
  const sentryInterceptor = app.get(SentryInterceptor);
  app.useGlobalInterceptors(sentryInterceptor, new TransformInterceptor());

  // enable cookie parsing so guards can read cookies
  app.use(cookieParser());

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

  // Setup Swagger
  if (isDevelopment) {
    const config = new DocumentBuilder()
      .setTitle('Moni Affiliate API')
      .setDescription('Affiliate Management System API documentation')
      .setVersion('1.0')
      .addTag('auth', 'Authentication endpoints')
      .addTag('user', 'User management endpoints')
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document);
  }

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
