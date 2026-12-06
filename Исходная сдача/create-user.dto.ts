import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEmail } from 'class-validator';

export class CreateUserDto {

  @ApiProperty({
    example: 'Анна Иванова',
    description: 'Полное имя пользователя'
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: 'anna@example.com'
  })
  @IsEmail()
  email: string;
}