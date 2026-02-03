import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '@nestjs/common';
import pino from 'pino';
import pretty from 'pino-pretty';

@Injectable()
export class PinoLoggerService implements LoggerService {
  private logger: pino.Logger;

  constructor(private configService: ConfigService) {
    const logLevel = this.configService.get('logger.LOG_LEVEL', 'info');
    const isProduction = process.env.NODE_ENV === 'production';

    // Production: structured JSON logs, minimal overhead
    if (isProduction) {
      this.logger = pino({
        level: logLevel,
        formatters: {
          level: (label) => {
            return { level: label.toUpperCase() };
          },
          bindings: () => {
            return {
              environment: process.env.NODE_ENV,
              service: 'moni-affiliate',
            };
          },
        },
        timestamp: pino.stdTimeFunctions.isoTime,
      });
    } else {
      // Development: colored, human-readable output
      this.logger = pino(
        {
          level: logLevel,
          formatters: {
            level: (label) => {
              return { level: label.toUpperCase() };
            },
          },
          timestamp: pino.stdTimeFunctions.isoTime,
        },
        pretty({
          colorize: true,
          singleLine: false,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
          messageFormat: '{levelLabel} {msg}',
        }),
      );
    }
  }

  log(message: string, context?: string) {
    this.logger.info({ context }, message);
  }

  error(message: string, trace?: string, context?: string) {
    this.logger.error({ trace, context }, message);
  }

  warn(message: string, context?: string) {
    this.logger.warn({ context }, message);
  }

  debug(message: string, context?: string) {
    this.logger.debug({ context }, message);
  }

  verbose(message: string, context?: string) {
    this.logger.trace({ context }, message);
  }
}
