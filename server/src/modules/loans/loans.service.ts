import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { LoanStatus, ReservationStatus, ReservationType } from '@prisma/client';

@Injectable()
export class LoansService {
  constructor(private prisma: PrismaService) {}

  async getMyLoans(userId: string, statusQuery?: string) {
    const where: any = { userId };

    if (statusQuery === 'ACTIVE') {
      where.status = LoanStatus.ACTIVE;
    } else if (statusQuery === 'HISTORY') {
      where.status = { in: [LoanStatus.RETURNED, LoanStatus.OVERDUE] };
    } else if (statusQuery && Object.values(LoanStatus).includes(statusQuery as LoanStatus)) {
      where.status = statusQuery as LoanStatus;
    }

    const loans = await this.prisma.loan.findMany({
      where,
      include: {
        copy: {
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
          },
        },
      },
      orderBy: { borrowedAt: 'desc' },
    });

    return loans;
  }

  async renew(userId: string, id: string) {
    return await this.prisma.$transaction(async (tx) => {
      const loan = await tx.loan.findUnique({
        where: { id },
        include: {
          copy: {
            include: {
              book: true,
            },
          },
        },
      });

      if (!loan) {
        throw new NotFoundException(`Không tìm thấy phiếu mượn với mã: ${id}`);
      }

      // Check ownership (anti-IDOR)
      if (loan.userId !== userId) {
        throw new ForbiddenException('Bạn không có quyền gia hạn phiếu mượn của người khác');
      }

      // Check if loan is active
      if (loan.status !== LoanStatus.ACTIVE) {
        throw new BadRequestException('Chỉ có thể gia hạn phiếu mượn đang trong trạng thái ACTIVE');
      }

      // Check overdue
      const now = new Date();
      if (now > new Date(loan.dueDate)) {
        throw new BadRequestException(
          'Tài liệu đã quá hạn trả, không thể tự gia hạn trực tuyến. Vui lòng hoàn trả tại quầy và thanh toán phí phạt (nếu có).',
        );
      }

      // Check renew limit (max 2 renewals per patron regulation)
      if (loan.renewCount >= 2) {
        throw new BadRequestException(
          'Tài liệu này đã đạt giới hạn tối đa số lần gia hạn (2 lần theo quy định thư viện)',
        );
      }

      // Check if another reader is in WAITLIST for this book
      const waitingReservation = await tx.reservation.findFirst({
        where: {
          bookId: loan.copy.bookId,
          type: ReservationType.WAITLIST,
          status: { in: [ReservationStatus.PENDING, ReservationStatus.READY] },
        },
      });

      if (waitingReservation) {
        throw new BadRequestException(
          'Đầu sách này hiện đang có bạn đọc khác xếp hàng đợi, không thể gia hạn tiếp',
        );
      }

      // Automatically add 7 days to dueDate
      const newDueDate = new Date(new Date(loan.dueDate).getTime() + 7 * 24 * 60 * 60 * 1000);

      const updated = await tx.loan.update({
        where: { id },
        data: {
          dueDate: newDueDate,
          renewCount: loan.renewCount + 1,
        },
        include: {
          copy: {
            include: {
              book: true,
            },
          },
        },
      });

      return updated;
    });
  }
}
