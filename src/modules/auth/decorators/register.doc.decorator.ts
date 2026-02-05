import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthResponseDto } from '../dto/auth-response.dto';

export function RegisterApiDoc() {
  return applyDecorators(
    ApiOperation({ summary: 'User registration' }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'User registered successfully',
      type: AuthResponseDto,
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Invalid credentials',
    }),
  );
}
