import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions, TypeOrmOptionsFactory } from '@nestjs/typeorm';
import { EAppConfig } from 'src/common/utils/constants';

@Injectable()
export class TypeOrmConfigService implements TypeOrmOptionsFactory {
  constructor(private configService: ConfigService) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    const isDevelopment = process.env.NODE_ENV === 'development';
    const databaseConfig = this.configService.get(EAppConfig.DATABASE);

    return {
      type: 'postgres',
      host: databaseConfig.host,
      port: databaseConfig.port,
      username: databaseConfig.username,
      password: databaseConfig.password,
      database: databaseConfig.database,
      entities: [`${__dirname}/../**/entities/*.entity{.ts,.js}`],
      migrations: [`${__dirname}/../database/migrations/*.{ts,js}`],
      migrationsRun: false,
      synchronize: isDevelopment,
      logging: isDevelopment,
      ssl: false,
    };
  }
}
