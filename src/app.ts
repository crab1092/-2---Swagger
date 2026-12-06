import { Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { UsersModule } from './users';
import { ProductsModule } from './products';

@Module({ imports: [ConfigModule.forRoot({ isGlobal: true }), ProductsModule, UsersModule] })
class AppModule {}

export async function createApp() {
  const app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    validationError: { target: false, value: false },
  }));
  const options = new DocumentBuilder().setTitle('Каталог и пользователи').setVersion('2.0').build();
  SwaggerModule.setup('api', app, SwaggerModule.createDocument(app, options));
  return app;
}
