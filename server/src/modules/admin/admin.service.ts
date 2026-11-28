import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ReservationStatus, LoanStatus, FineStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const now = new Date();

    const [
      totalBooks,
      totalCopies,
      availableCopies,
      borrowedCopies,
      reservedCopies,
      pendingReservations,
      finesAggregate,
      overdueLoansCount,
    ] = await Promise.all([
      this.prisma.book.count(),
      this.prisma.bookCopy.count(),
      this.prisma.bookCopy.count({ where: { status: 'AVAILABLE' } }),
      this.prisma.bookCopy.count({ where: { status: 'BORROWED' } }),
      this.prisma.bookCopy.count({ where: { status: 'RESERVED' } }),
      this.prisma.reservation.count({
        where: {
          status: { in: [ReservationStatus.PENDING, ReservationStatus.READY] },
        },
      }),
      this.prisma.fine.aggregate({
        where: { status: FineStatus.UNPAID },
        _sum: { amount: true },
      }),
      this.prisma.loan.count({
        where: {
          status: LoanStatus.ACTIVE,
          dueDate: { lt: now },
        },
      }),
    ]);

    return {
      totalBooks,
      totalCopies,
      availableCopies,
      borrowedCopies,
      reservedCopies,
      pendingReservations,
      totalUnpaidFines: finesAggregate._sum.amount || 0,
      overdueLoansCount,
    };
  }

  async getReservations(status?: ReservationStatus) {
    const where = status ? { status } : {};
    return this.prisma.reservation.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            code: true,
          },
        },
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            coverUrl: true,
            category: true,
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
      take: 20,
    });
  }

  async getLoans(status?: LoanStatus, isOverdue?: boolean) {
    const now = new Date();
    const where: any = {};
    if (status) {
      where.status = status;
    }
    if (isOverdue) {
      where.status = LoanStatus.ACTIVE;
      where.dueDate = { lt: now };
    }

    return this.prisma.loan.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            code: true,
          },
        },
        copy: {
          include: {
            book: {
              select: {
                id: true,
                title: true,
                author: true,
                coverUrl: true,
              },
            },
          },
        },
      },
      orderBy: { dueDate: 'asc' },
      take: 20,
    });
  }
}
