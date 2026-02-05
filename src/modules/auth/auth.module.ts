import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { EAppConfig } from 'src/common/utils/constants';
import { JwtDto } from 'src/config/jwt/jwt.dto';
import { JwtModuleOptions } from '@nestjs/jwt/dist/interfaces/jwt-module-options.interface';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const jwtConfig = config.get<JwtDto>(EAppConfig.JWT) as JwtDto;

        const moduleConfig: JwtModuleOptions = {
          secret: jwtConfig.jwtSecret,
          signOptions: {
            expiresIn: jwtConfig.jwtExpiresIn,
          },
        };

        return moduleConfig;
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
