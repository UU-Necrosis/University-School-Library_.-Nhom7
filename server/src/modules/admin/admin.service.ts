import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  ReservationStatus,
  LoanStatus,
  FineStatus,
  ReservationType,
  BookCopyStatus,
} from '@prisma/client';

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
      this.prisma.bookCopy.count({ where: { status: BookCopyStatus.AVAILABLE } }),
      this.prisma.bookCopy.count({ where: { status: BookCopyStatus.BORROWED } }),
      this.prisma.bookCopy.count({ where: { status: BookCopyStatus.RESERVED } }),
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
      take: 50,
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
      take: 50,
    });
  }

  // ----------------------------------------------------
  // GIAO SÁCH TẠI QUẦY (CHECKOUT)
  // ----------------------------------------------------
  async checkout(dto: {
    reservationCode?: string;
    copyBarcode?: string;
    userCode?: string;
  }) {
    const code = dto.reservationCode?.trim();
    if (!code) {
      throw new BadRequestException(
        'Vui lòng cung cấp mã phiếu giữ chỗ (RES-...) để thực hiện giao sách tại quầy.',
      );
    }

    return await this.prisma.$transaction(async (tx) => {
      // 1. Tìm phiếu đặt trước
      const reservation = await tx.reservation.findFirst({
        where: {
          code: { equals: code, mode: 'insensitive' },
        },
        include: {
          user: true,
          book: true,
          copy: true,
        },
      });

      if (!reservation) {
        throw new NotFoundException(
          `Không tìm thấy phiếu giữ chỗ với mã "${code}". Vui lòng kiểm tra lại.`,
        );
      }

      if (reservation.status === ReservationStatus.COMPLETED) {
        throw new BadRequestException(
          `Phiếu giữ chỗ "${code}" đã hoàn tất giao nhận sách trước đó.`,
        );
      }

      if (reservation.status === ReservationStatus.CANCELLED) {
        throw new BadRequestException(
          `Phiếu giữ chỗ "${code}" đã bị hủy, không thể giao sách.`,
        );
      }

      if (reservation.status === ReservationStatus.EXPIRED) {
        throw new BadRequestException(
          `Phiếu giữ chỗ "${code}" đã quá hạn 48 giờ và đã hết hiệu lực.`,
        );
      }

      // Kiểm tra quá hạn 48h
      const now = new Date();
      if (reservation.expiresAt && now > reservation.expiresAt) {
        await tx.reservation.update({
          where: { id: reservation.id },
          data: { status: ReservationStatus.EXPIRED },
        });
        if (reservation.copyId) {
          await tx.bookCopy.update({
            where: { id: reservation.copyId },
            data: { status: BookCopyStatus.AVAILABLE },
          });
        }
        throw new BadRequestException(
          `Phiếu giữ chỗ "${code}" đã quá hạn 48 giờ. Bản sao đã được mở lại cho các bạn đọc khác.`,
        );
      }

      // 2. Kiểm tra hạn mức mượn (tối đa 5 cuốn cho sinh viên)
      const activeLoansCount = await tx.loan.count({
        where: {
          userId: reservation.userId,
          status: LoanStatus.ACTIVE,
        },
      });

      if (activeLoansCount >= 5) {
        throw new BadRequestException(
          `Bạn đọc "${reservation.user.name}" (${reservation.user.code}) đã đạt hạn mức tối đa 5 cuốn đang mượn. Vui lòng hoàn trả bớt tài liệu trước khi nhận mượn thêm.`,
        );
      }

      // 3. Xác định bản sao vật lý
      let copy = reservation.copy;
      if (!copy && reservation.copyId) {
        copy = await tx.bookCopy.findUnique({ where: { id: reservation.copyId } });
      }
      if (!copy) {
        copy = await tx.bookCopy.findFirst({
          where: {
            bookId: reservation.bookId,
            status: { in: [BookCopyStatus.AVAILABLE, BookCopyStatus.RESERVED] },
          },
        });
      }

      if (!copy) {
        throw new BadRequestException(
          `Không tìm thấy bản sao khả dụng của ấn phẩm "${reservation.book.title}" để giao tại quầy.`,
        );
      }

      // 4. Sinh mã phiếu mượn: LN-2026-XXXXXX
      const randomSuffix = Math.random().toString(36).substring(2, 8).toUpperCase();
      const loanCode = `LN-2026-${randomSuffix}`;
      const dueDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000); // 14 ngày

      // 5. Cập nhật phiếu đặt trước sang COMPLETED
      await tx.reservation.update({
        where: { id: reservation.id },
        data: {
          status: ReservationStatus.COMPLETED,
          copyId: copy.id,
        },
      });

      // 6. Cập nhật bản sao sang BORROWED
      await tx.bookCopy.update({
        where: { id: copy.id },
        data: { status: BookCopyStatus.BORROWED },
      });

      // 7. Tạo lượt mượn (Loan)
      const loan = await tx.loan.create({
        data: {
          code: loanCode,
          userId: reservation.userId,
          copyId: copy.id,
          borrowedAt: now,
          dueDate: dueDate,
          renewCount: 0,
          status: LoanStatus.ACTIVE,
        },
        include: {
          user: {
            select: { id: true, name: true, code: true, email: true },
          },
          copy: {
            include: {
              book: {
                select: {
                  id: true,
                  title: true,
                  author: true,
                  coverUrl: true,
                  category: true,
                },
              },
            },
          },
        },
      });

      return {
        message: `Đã giao sách thành công cho bạn đọc ${reservation.user.name}. Lập phiếu mượn ${loanCode} (Hạn trả 14 ngày).`,
        loan,
        reservationCode: reservation.code,
      };
    });
  }

  // ----------------------------------------------------
  // NHẬN TRẢ SÁCH TẠI QUẦY (CHECK-IN / RETURN)
  // ----------------------------------------------------
  async returnLoan(dto: {
    loanId?: string;
    loanCode?: string;
    barcode?: string;
  }) {
    const loanId = dto.loanId?.trim();
    const loanCode = dto.loanCode?.trim();
    const barcode = dto.barcode?.trim();

    if (!loanId && !loanCode && !barcode) {
      throw new BadRequestException(
        'Vui lòng cung cấp mã phiếu mượn (LN-...) hoặc mã vạch bản sao (Barcode) để nhận trả tài liệu.',
      );
    }

    return await this.prisma.$transaction(async (tx) => {
      // 1. Tìm lượt mượn đang active hoặc overdue
      let loan: any = null;
      if (loanId) {
        loan = await tx.loan.findUnique({
          where: { id: loanId },
          include: {
            user: true,
            copy: { include: { book: true } },
          },
        });
      } else if (loanCode) {
        loan = await tx.loan.findFirst({
          where: { code: { equals: loanCode, mode: 'insensitive' } },
          include: {
            user: true,
            copy: { include: { book: true } },
          },
        });
      } else if (barcode) {
        loan = await tx.loan.findFirst({
          where: {
            copy: { barcode: { equals: barcode, mode: 'insensitive' } },
            status: { in: [LoanStatus.ACTIVE, LoanStatus.OVERDUE] },
          },
          include: {
            user: true,
            copy: { include: { book: true } },
          },
        });
      }

      if (!loan) {
        throw new NotFoundException(
          'Không tìm thấy thông tin lượt mượn tương ứng hoặc ấn phẩm này đã được nhận trả trước đó.',
        );
      }

      if (loan.status === LoanStatus.RETURNED) {
        throw new BadRequestException(
          `Ấn phẩm "${loan.copy.book.title}" (Mã mượn ${loan.code}) đã được nhận trả tại quầy trước đó.`,
        );
      }

      // 2. Tính toán trễ hạn & phạt quá hạn (5.000 đ/ngày)
      const now = new Date();
      const dueDate = new Date(loan.dueDate);
      const isOverdue = now > dueDate;
      let daysOverdue = 0;
      let fineAmount = 0;
      let fineRecord: any = null;

      if (isOverdue) {
        const diffTime = now.getTime() - dueDate.getTime();
        daysOverdue = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
        fineAmount = daysOverdue * 5000;

        fineRecord = await tx.fine.create({
          data: {
            userId: loan.userId,
            loanId: loan.id,
            reason: `Quá hạn trả ấn phẩm "${loan.copy.book.title}" ${daysOverdue} ngày (5.000 đ/ngày)`,
            amount: fineAmount,
            status: FineStatus.UNPAID,
          },
        });
      }

      // 3. Đánh dấu lượt mượn là RETURNED
      const updatedLoan = await tx.loan.update({
        where: { id: loan.id },
        data: {
          status: LoanStatus.RETURNED,
          returnedAt: now,
        },
        include: {
          user: { select: { id: true, name: true, code: true, email: true } },
          copy: { include: { book: true } },
        },
      });

      // 4. Kiểm tra hàng đợi đặt trước (WAITLIST FIFO)
      const nextWaitlist = await tx.reservation.findFirst({
        where: {
          bookId: loan.copy.bookId,
          type: ReservationType.WAITLIST,
          status: ReservationStatus.PENDING,
        },
        orderBy: { createdAt: 'asc' },
        include: { user: true },
      });

      let nextPatronInfo: any = null;
      if (nextWaitlist) {
        const holdExpires = new Date(now.getTime() + 48 * 60 * 60 * 1000);
        await tx.reservation.update({
          where: { id: nextWaitlist.id },
          data: {
            type: ReservationType.HOLD_PICKUP,
            status: ReservationStatus.READY,
            copyId: loan.copyId,
            expiresAt: holdExpires,
          },
        });

        await tx.bookCopy.update({
          where: { id: loan.copyId },
          data: { status: BookCopyStatus.RESERVED },
        });

        nextPatronInfo = {
          reservationCode: nextWaitlist.code,
          userName: nextWaitlist.user.name,
          userCode: nextWaitlist.user.code,
          userEmail: nextWaitlist.user.email,
          expiresAt: holdExpires,
        };
      } else {
        // Trả bản sao về trạng thái AVAILABLE trên kệ
        await tx.bookCopy.update({
          where: { id: loan.copyId },
          data: { status: BookCopyStatus.AVAILABLE },
        });
      }

      const overdueNotice = isOverdue
        ? ` Phát sinh phí phạt quá hạn: ${fineAmount.toLocaleString('vi-VN')} đ (${daysOverdue} ngày trễ).`
        : '';
      const waitlistNotice = nextPatronInfo
        ? ` Bản sao được chuyển giữ chỗ 48h cho bạn đọc ${nextPatronInfo.userName} trong hàng đợi.`
        : ' Bản sao đã được xếp về trạng thái khả dụng trên kệ sách.';

      return {
        message: `Đã nhận trả ấn phẩm "${loan.copy.book.title}" thành công.${overdueNotice}${waitlistNotice}`,
        loan: updatedLoan,
        isOverdue,
        daysOverdue,
        fineAmount,
        fineId: fineRecord?.id,
        nextPatron: nextPatronInfo,
      };
    });
  }
}
