import { IsNumber, IsString } from 'class-validator';

export class JwtDto {
  @IsString()
  jwtSecret: string;

  @IsNumber()
  jwtExpiresIn: number;

  @IsNumber()
  jwtRefreshExpiresIn: number;

  @IsString()
  jwtRefreshSecret: string;
}
