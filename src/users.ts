import {
  Body, ConflictException, Controller, Get, Injectable, Module, NotFoundException,
  Param, ParseIntPipe, Post,
} from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsEmail, IsString, Matches, MaxLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'Анна Иванова' })
  @IsString()
  @Matches(/\S/)
  @MaxLength(100)
  name!: string;

  @ApiProperty({ example: 'anna@example.com' })
  @IsEmail()
  @MaxLength(254)
  email!: string;
}

type Profile = CreateUserDto & { id: number };

@Injectable()
class UsersService {
  private readonly rows = new Map<number, Profile>([
    [1, { id: 1, name: 'Anna', email: 'anna@example.com' }],
    [2, { id: 2, name: 'Ivan', email: 'ivan@example.com' }],
  ]);
  private nextId = 3;

  list() { return [...this.rows.values()]; }

  get(id: number) {
    const row = this.rows.get(id);
    if (!row) throw new NotFoundException('Пользователь не найден');
    return row;
  }

  create(dto: CreateUserDto) {
    const email = dto.email.toLowerCase();
    if (this.list().some((row) => row.email === email)) {
      throw new ConflictException('Этот email уже занят');
    }
    const row = { id: this.nextId++, name: dto.name, email };
    this.rows.set(row.id, row);
    return row;
  }
}

@ApiTags('users')
@Controller('users')
class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Получить список пользователей' })
  list() { return this.users.list(); }

  @Get(':id')
  @ApiOperation({ summary: 'Получить профиль пользователя' })
  get(@Param('id', ParseIntPipe) id: number) { return this.users.get(id); }

  @Post()
  @ApiOperation({ summary: 'Создать профиль пользователя' })
  create(@Body() dto: CreateUserDto) { return this.users.create(dto); }
}

@Module({ controllers: [UsersController], providers: [UsersService] })
export class UsersModule {}
