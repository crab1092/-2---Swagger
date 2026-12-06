import {
  Body, Controller, Delete, Get, HttpCode, Injectable, Module, NotFoundException,
  Param, ParseIntPipe, Patch, Post, Query,
} from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiTags, PartialType } from '@nestjs/swagger';
import { IsNumber, IsString, Matches, MaxLength, Min } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Кофемолка' })
  @IsString()
  @Matches(/\S/)
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: 2490.50, minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price!: number;

  @ApiProperty({ example: 'Техника' })
  @IsString()
  @Matches(/\S/)
  @MaxLength(80)
  category!: string;
}

export class UpdateProductDto extends PartialType(CreateProductDto, { skipNullProperties: false }) {}

type Product = CreateProductDto & { id: number };

@Injectable()
class ProductsService {
  private nextId = 4;
  private readonly rows = new Map<number, Product>([
    [1, { id: 1, name: 'Ноутбук', price: 75000, category: 'Электроника' }],
    [2, { id: 2, name: 'Смартфон', price: 45000, category: 'Электроника' }],
    [3, { id: 3, name: 'Наушники', price: 8000, category: 'Аксессуары' }],
  ]);

  list(category?: string) {
    const rows = [...this.rows.values()];
    return category
      ? rows.filter((row) => row.category.toLowerCase() === category.trim().toLowerCase())
      : rows;
  }

  get(id: number) {
    const row = this.rows.get(id);
    if (!row) throw new NotFoundException('Товар не найден');
    return row;
  }

  create(dto: CreateProductDto) {
    const row = { ...dto, id: this.nextId++ };
    this.rows.set(row.id, row);
    return row;
  }

  update(id: number, dto: UpdateProductDto) {
    return Object.assign(this.get(id), dto);
  }

  remove(id: number) {
    this.get(id);
    this.rows.delete(id);
  }
}

@ApiTags('products')
@Controller('products')
class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Получить товары с фильтром по категории' })
  list(@Query('category') category?: string) {
    return this.products.list(typeof category === 'string' ? category : undefined);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить товар' })
  get(@Param('id', ParseIntPipe) id: number) { return this.products.get(id); }

  @Post()
  @ApiOperation({ summary: 'Добавить товар' })
  create(@Body() dto: CreateProductDto) { return this.products.create(dto); }

  @Patch(':id')
  @ApiOperation({ summary: 'Изменить товар' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProductDto) {
    return this.products.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Удалить товар' })
  remove(@Param('id', ParseIntPipe) id: number) { this.products.remove(id); }
}

@Module({ controllers: [ProductsController], providers: [ProductsService] })
export class ProductsModule {}
