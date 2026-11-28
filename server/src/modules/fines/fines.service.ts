import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { FineStatus } from '@prisma/client';

@Injectable()
export class FinesService {
  constructor(private prisma: PrismaService) {}

  async getMyFines(userId: string) {
    const fines = await this.prisma.fine.findMany({
      where: { userId },
      include: {
        loan: {
          select: {
            id: true,
            code: true,
            borrowedAt: true,
            dueDate: true,
            returnedAt: true,
            copy: {
              select: {
                barcode: true,
                book: {
                  select: {
                    id: true,
                    title: true,
                    coverUrl: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalUnpaid = fines
      .filter((f) => f.status === FineStatus.UNPAID)
      .reduce((sum, f) => sum + f.amount, 0);

    return {
      fines,
      totalUnpaid,
    };
  }
}
