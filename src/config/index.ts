import { registerDatabaseConfig } from './database/database.config';
import { registerLoggerConfig } from './logger/logger.config';

export const APP_CONFIG = [registerDatabaseConfig, registerLoggerConfig];
