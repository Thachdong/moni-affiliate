import { registerAs } from '@nestjs/config';
import { EAppConfig } from '../logger/logger.enum';
import { validateConfig } from '../validate-config.util';
import { JwtDto } from './jwt.dto';

export const registerJwtConfig = registerAs(EAppConfig.JWT, async () => {
  const config = {
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: parseInt(process.env.JWT_EXPIRES_IN as string, 10),
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
    jwtRefreshExpiresIn: parseInt(
      process.env.JWT_REFRESH_EXPIRES_IN as string,
      10,
    ),
  };

  await validateConfig(JwtDto, config);

  return config;
});
