import { registerAs } from '@nestjs/config';
import { IsEnum } from 'class-validator';
import { validateConfig } from '../validate-config.util';

export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

export class LoggerConfigDto {
  @IsEnum(LogLevel)
  LOG_LEVEL: LogLevel = LogLevel.INFO;

  [key: string]: unknown;
}

export const registerLoggerConfig = registerAs('logger', async () => {
  const config = {
    LOG_LEVEL: (process.env.LOG_LEVEL as LogLevel) || LogLevel.INFO,
  };

  await validateConfig(LoggerConfigDto, config);
  return config;
});
