import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { CATALOG_SLUG_MAP } from '../books/books.service';
import { BookCopyStatus, ReservationStatus, ReservationType } from '@prisma/client';

@Injectable()
export class ReservationsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createDto: CreateReservationDto) {
    const { bookId } = createDto;

    return await this.prisma.$transaction(async (tx) => {
      // 1. Resolve book
      const mappedSlug = CATALOG_SLUG_MAP[bookId] || bookId;
      const book = await tx.book.findFirst({
        where: {
          OR: [
            { id: bookId },
            { slug: bookId },
            { slug: mappedSlug },
          ],
        },
      });

      if (!book) {
        throw new NotFoundException(`Không tìm thấy đầu sách với định danh: ${bookId}`);
      }

      // 2. Check maximum 5 active items limit (active loans + pending/ready reservations)
      const activeLoansCount = await tx.loan.count({
        where: {
          userId,
          status: 'ACTIVE',
        },
      });

      const activeReservationsCount = await tx.reservation.count({
        where: {
          userId,
          status: { in: [ReservationStatus.PENDING, ReservationStatus.READY] },
        },
      });

      if (activeLoansCount + activeReservationsCount >= 5) {
        throw new BadRequestException(
          'Bạn đã đạt giới hạn tối đa 5 cuốn sách đang mượn hoặc giữ chỗ (theo Quy định Thư viện)',
        );
      }

      // 3. Prevent duplicate active loan or reservation for the SAME book
      const existingLoan = await tx.loan.findFirst({
        where: {
          userId,
          status: 'ACTIVE',
          copy: {
            bookId: book.id,
          },
        },
      });

      if (existingLoan) {
        throw new ConflictException(
          'Bạn đang mượn một bản sao của đầu sách này, không thể đặt thêm',
        );
      }

      const existingReservation = await tx.reservation.findFirst({
        where: {
          userId,
          bookId: book.id,
          status: { in: [ReservationStatus.PENDING, ReservationStatus.READY] },
        },
      });

      if (existingReservation) {
        throw new ConflictException(
          'Bạn đã có phiếu đặt trước hoặc đang giữ chỗ cho đầu sách này',
        );
      }

      // 4. Find available copy
      const availableCopy = await tx.bookCopy.findFirst({
        where: {
          bookId: book.id,
          status: BookCopyStatus.AVAILABLE,
        },
        orderBy: { barcode: 'asc' },
      });

      // Generate random unique reservation code
      const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
      const code = `RES-2026-${randomPart}`;

      if (availableCopy) {
        // Lock copy to RESERVED
        await tx.bookCopy.update({
          where: { id: availableCopy.id },
          data: { status: BookCopyStatus.RESERVED },
        });

        const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); // +48h

        const reservation = await tx.reservation.create({
          data: {
            code,
            userId,
            bookId: book.id,
            copyId: availableCopy.id,
            type: ReservationType.HOLD_PICKUP,
            status: ReservationStatus.PENDING,
            expiresAt,
          },
          include: {
            book: true,
            copy: true,
          },
        });

        return reservation;
      } else {
        // No available copies -> create WAITLIST
        const reservation = await tx.reservation.create({
          data: {
            code,
            userId,
            bookId: book.id,
            copyId: null,
            type: ReservationType.WAITLIST,
            status: ReservationStatus.PENDING,
            expiresAt: null,
          },
          include: {
            book: true,
          },
        });

        return reservation;
      }
    });
  }

  async getMyReservations(userId: string) {
    const reservations = await this.prisma.reservation.findMany({
      where: { userId },
      include: {
        book: {
          select: {
            id: true,
            slug: true,
            title: true,
            author: true,
            coverUrl: true,
            category: true,
            categorySlug: true,
            ddcCode: true,
          },
        },
        copy: {
          select: {
            id: true,
            barcode: true,
            shelfLocation: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return reservations;
  }

  async cancel(userId: string, id: string) {
    return await this.prisma.$transaction(async (tx) => {
      const reservation = await tx.reservation.findUnique({
        where: { id },
      });

      if (!reservation) {
        throw new NotFoundException(`Không tìm thấy phiếu đặt trước với mã: ${id}`);
      }

      if (reservation.userId !== userId) {
        throw new ForbiddenException('Bạn không có quyền hủy phiếu đặt trước của người khác');
      }

      if (
        reservation.status === ReservationStatus.CANCELLED ||
        reservation.status === ReservationStatus.COMPLETED ||
        reservation.status === ReservationStatus.EXPIRED
      ) {
        throw new BadRequestException('Phiếu đặt trước này đã hoàn tất, hết hạn hoặc đã hủy trước đó');
      }

      // Update reservation status to CANCELLED
      const updated = await tx.reservation.update({
        where: { id },
        data: { status: ReservationStatus.CANCELLED },
        include: {
          book: true,
          copy: true,
        },
      });

      // If a physical copy was reserved, release it back to AVAILABLE
      if (reservation.copyId) {
        await tx.bookCopy.update({
          where: { id: reservation.copyId },
          data: { status: BookCopyStatus.AVAILABLE },
        });
      }

      return updated;
    });
  }
}
