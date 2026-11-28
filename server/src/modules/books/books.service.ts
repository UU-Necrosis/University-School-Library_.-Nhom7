import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryBooksDto } from './dto/query-books.dto';
import { BookCopyStatus, Prisma } from '@prisma/client';

export const CATALOG_SLUG_MAP: Record<string, string> = {
  '1': 'kinh-te-hoc-luong-tu',
  'b2': 'kinh-te-luong-ung-dung',
  '3': 'may-hoc-va-tri-tue-nhan-tao',
  'b1': 'artificial-intelligence-modern-approach',
  'b4': 'quy-hoach-luoi-dien-thong-minh',
  '4': 'tac-dong-bien-doi-khi-hau-dbscl',
  'b3': 'vat-lieu-ban-dan-2d-quang-dien-tu',
  '2': 'quantum-computing-information-theory',
  'vh-01': 'rung-na-uy',
  'vh-02': 'nhung-nguoi-khon-kho',
  'tt-01': 'doraemon-tuyen-tap-khoa-hoc-vien-tuong',
  'tt-02': 'logicomix-hanh-trinh-tim-kiem-chan-ly',
};

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryBooksDto) {
    const { q, category, availability, page = 1, limit = 20 } = query;
    const skip = (Math.max(1, page) - 1) * Math.max(1, limit);
    const take = Math.max(1, limit);

    const where: Prisma.BookWhereInput = {};

    if (q && q.trim()) {
      const keyword = q.trim();
      where.OR = [
        { title: { contains: keyword, mode: 'insensitive' } },
        { author: { contains: keyword, mode: 'insensitive' } },
        { isbn: { contains: keyword, mode: 'insensitive' } },
        { ddcCode: { contains: keyword, mode: 'insensitive' } },
        { category: { contains: keyword, mode: 'insensitive' } },
      ];
    }

    if (category && category.trim()) {
      where.categorySlug = category.trim().toLowerCase();
    }

    const books = await this.prisma.book.findMany({
      where,
      include: {
        copies: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    const mappedBooks = books.map((book) => {
      const totalCopies = book.copies.length;
      const availableCopies = book.copies.filter(
        (c) => c.status === BookCopyStatus.AVAILABLE,
      ).length;

      return {
        id: book.id,
        slug: book.slug,
        title: book.title,
        author: book.author,
        category: book.category,
        categorySlug: book.categorySlug,
        ddcCode: book.ddcCode,
        isbn: book.isbn,
        publisher: book.publisher,
        publishYear: book.publishYear,
        description: book.description,
        coverUrl: book.coverUrl,
        totalCopies,
        availableCopies,
        available: availableCopies > 0,
        createdAt: book.createdAt,
        updatedAt: book.updatedAt,
      };
    });

    // Filter by availability in memory if requested
    let filtered = mappedBooks;
    if (availability === 'available') {
      filtered = mappedBooks.filter((b) => b.availableCopies > 0);
    } else if (availability === 'unavailable') {
      filtered = mappedBooks.filter((b) => b.availableCopies === 0);
    }

    const total = filtered.length;
    const paginated = filtered.slice(skip, skip + take);

    return {
      items: paginated,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async findByIdOrSlug(identifier: string) {
    const mappedSlug = CATALOG_SLUG_MAP[identifier] || identifier;

    const book = await this.prisma.book.findFirst({
      where: {
        OR: [
          { id: identifier },
          { slug: identifier },
          { slug: mappedSlug },
        ],
      },
      include: {
        copies: {
          orderBy: { barcode: 'asc' },
        },
        reservations: {
          where: {
            type: 'WAITLIST',
            status: { in: ['PENDING', 'READY'] },
          },
        },
      },
    });

    if (!book) {
      throw new NotFoundException(`Không tìm thấy đầu sách với định danh: ${identifier}`);
    }

    const totalCopies = book.copies.length;
    const availableCopies = book.copies.filter(
      (c) => c.status === BookCopyStatus.AVAILABLE,
    ).length;
    const waitlistCount = book.reservations.length;

    return {
      id: book.id,
      slug: book.slug,
      title: book.title,
      author: book.author,
      category: book.category,
      categorySlug: book.categorySlug,
      ddcCode: book.ddcCode,
      isbn: book.isbn,
      publisher: book.publisher,
      publishYear: book.publishYear,
      description: book.description,
      coverUrl: book.coverUrl,
      totalCopies,
      availableCopies,
      available: availableCopies > 0,
      waitlistCount,
      copies: book.copies.map((c) => ({
        id: c.id,
        barcode: c.barcode,
        shelfLocation: c.shelfLocation,
        status: c.status,
      })),
      createdAt: book.createdAt,
      updatedAt: book.updatedAt,
    };
  }
}
