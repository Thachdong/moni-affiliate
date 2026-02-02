import { registerAs } from '@nestjs/config';
import { EAppConfig } from 'src/common/utils/constants';
import { validateConfig } from '../validate-config.util';
import { DatabaseConfigDto } from './database.dto';

export const registerDatabaseConfig = registerAs(
  EAppConfig.DATABASE,
  async () => {
    const databaseConfig = {
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT as string, 10),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    };

    await validateConfig(DatabaseConfigDto, databaseConfig);

    return databaseConfig;
  },
);
