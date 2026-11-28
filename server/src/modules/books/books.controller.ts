import { Controller, Get, Param, Query, HttpStatus } from '@nestjs/common';
import { BooksService } from './books.service';
import { QueryBooksDto } from './dto/query-books.dto';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  async findAll(@Query() query: QueryBooksDto) {
    const result = await this.booksService.findAll(query);
    return {
      statusCode: HttpStatus.OK,
      message: 'Tra cứu danh mục sách thành công',
      data: result.items,
      meta: result.meta,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const data = await this.booksService.findByIdOrSlug(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Lấy chi tiết đầu sách thành công',
      data,
    };
  }
}
