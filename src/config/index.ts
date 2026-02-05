import { registerDatabaseConfig } from './database/database.config';
import { registerJwtConfig } from './jwt/jwt.config';
import { registerLoggerConfig } from './logger/logger.config';
import { registerSentryConfig } from './sentry/sentry.config';

export const APP_CONFIG = [
  registerDatabaseConfig,
  registerLoggerConfig,
  registerSentryConfig,
  registerJwtConfig,
];
