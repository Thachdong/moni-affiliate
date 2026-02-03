import { registerAs } from '@nestjs/config';
import { IsString, IsOptional, IsBoolean } from 'class-validator';
import { validateConfig } from '../validate-config.util';

export class SentryConfigDto {
  @IsOptional()
  @IsString()
  SENTRY_DSN?: string;

  @IsOptional()
  @IsString()
  SENTRY_ENVIRONMENT?: string;

  @IsOptional()
  @IsString()
  SENTRY_RELEASE?: string;

  @IsOptional()
  @IsBoolean()
  SENTRY_ENABLED?: boolean;

  [key: string]: unknown;
}

export const registerSentryConfig = registerAs('sentry', async () => {
  const isProduction = process.env.NODE_ENV === 'production';

  const config = {
    SENTRY_DSN: process.env.SENTRY_DSN || '',
    SENTRY_ENVIRONMENT:
      process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV || 'development',
    SENTRY_RELEASE: process.env.SENTRY_RELEASE || 'unknown',
    SENTRY_ENABLED: isProduction && !!process.env.SENTRY_DSN,
  };

  await validateConfig(SentryConfigDto, config);
  return config;
});
