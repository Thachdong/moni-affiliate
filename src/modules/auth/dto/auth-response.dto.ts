import { ApiProperty } from '@nestjs/swagger';

export class UserDto {
  @ApiProperty({ description: 'User ID', example: '1234567890abcdef' })
  id: string;

  @ApiProperty({ description: 'User email', example: 'user@example.com' })
  email: string;
}

export class AuthResponseDto {
  @ApiProperty({
    description: 'JWT access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  access_token: string;

  @ApiProperty({ description: 'Authenticated user data', type: UserDto })
  user: UserDto;
}
