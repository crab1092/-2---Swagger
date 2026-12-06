import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

@ApiTags('users')
@Controller('users')
export class UsersController {

  @ApiOperation({
    summary: 'Получить список пользователей'
  })
  @ApiResponse({
    status: 200,
    description: 'Список пользователей успешно получен'
  })
  @Get()
  findAll() {
    return [
      { id: 1, name: 'Anna' },
      { id: 2, name: 'Ivan' }
    ];
  }

  @ApiOperation({
    summary: 'Получить пользователя по id'
  })
  @ApiResponse({
    status: 200,
    description: 'Пользователь найден'
  })
  @ApiResponse({
    status: 404,
    description: 'Пользователь не найден'
  })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return {
      id: id,
      name: 'Anna'
    };
  }
}