import { Controller, Post, Body, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { CookieOptions, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';

import {
  EAppConfig,
  EAppControllers,
  ECookieNames,
} from '@/common/utils/constants';
import { createAppResponse } from '@/common/utils/response.util';
import { LoginApiDoc } from './decorators/login.doc.decorator';
import { RegisterApiDoc } from './decorators/register.doc.decorator';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';

@ApiTags('auth')
@Controller(EAppControllers.AUTH)
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post('login')
  @LoginApiDoc()
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password,
    );
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { access_token } = await this.authService.login(user);
    const isDev = (process.env.NODE_ENV || 'development') === 'development';
    const jwtConfig = this.configService.get(EAppConfig.JWT);
    const cookieOptions: CookieOptions = {
      httpOnly: true,
      secure: !isDev,
      sameSite: 'lax',
      maxAge: jwtConfig.jwtExpiresIn,
    };
    res.cookie(ECookieNames.ACCESS_TOKEN, access_token, cookieOptions);

    return createAppResponse({ access_token, user });
  }

  @Post('register')
  @RegisterApiDoc()
  async register(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = { id: 1, email: loginDto.email };
    const { access_token } = await this.authService.login(user);

    const isDev = (process.env.NODE_ENV || 'development') === 'development';
    const jwtConfig = this.configService.get(EAppConfig.JWT);
    res.cookie('access_token', access_token, {
      httpOnly: true,
      secure: !isDev,
      sameSite: 'lax',
      maxAge: jwtConfig.jwtExpiresIn,
    });

    return createAppResponse({ access_token, user });
  }
}
