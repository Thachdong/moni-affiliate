import { ApiPropertyOptional } from '@nestjs/swagger';

export class AppResponseDto<T = any> {
  @ApiPropertyOptional({
    description: 'Whether the request succeeded',
    default: true,
  })
  success: boolean;

  @ApiPropertyOptional({ description: 'Optional human readable message' })
  message?: string;

  @ApiPropertyOptional({
    description: 'Response payload (type varies per endpoint)',
  })
  data?: T;

  @ApiPropertyOptional({
    description: 'Optional metadata (pagination, totals, etc.)',
    type: Object,
  })
  meta?: Record<string, any>;
}
