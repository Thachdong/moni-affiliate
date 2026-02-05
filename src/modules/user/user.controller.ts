import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiExtraModels,
} from '@nestjs/swagger';
import { UserDto } from '../auth/dto/auth-response.dto';
import { AppResponseDto } from '../../common/dtos/app-response.dto';
import { buildAppResponseSchema } from '../../common/utils/swagger.helpers';
import { createAppResponse } from '../../common/utils/response.util';

@ApiTags('user')
@ApiExtraModels(AppResponseDto, UserDto)
@Controller('users')
export class UserController {
  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiResponse({
    status: 200,
    description: 'User found',
    ...buildAppResponseSchema(UserDto),
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUser(@Param('id', ParseIntPipe) id: number) {
    // Example implementation
    const user = { id, email: 'user@example.com' };
    return createAppResponse(user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({
    status: 200,
    description: 'List of users',
    ...buildAppResponseSchema(UserDto, true),
  })
  async getAllUsers() {
    // Example implementation
    const users = [] as Array<Partial<UserDto>>;
    return createAppResponse(users);
  }
}
