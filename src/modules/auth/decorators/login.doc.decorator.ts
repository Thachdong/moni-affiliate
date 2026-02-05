import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthResponseDto } from '../dto/auth-response.dto';
import { buildAppResponseSchema } from '@/common/utils/swagger.helpers';

export function LoginApiDoc() {
  return applyDecorators(
    ApiOperation({ summary: 'User login' }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'User logged in successfully',
      ...buildAppResponseSchema(AuthResponseDto),
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Invalid credentials',
      ...buildAppResponseSchema(null),
    }),
  );
}
