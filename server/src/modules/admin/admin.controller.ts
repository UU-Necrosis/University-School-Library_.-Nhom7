import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role, ReservationStatus, LoanStatus } from '@prisma/client';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.LIBRARIAN, Role.STAFF)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  async getStats() {
    const stats = await this.adminService.getStats();
    return {
      statusCode: 200,
      data: stats,
    };
  }

  @Get('reservations')
  async getReservations(@Query('status') status?: ReservationStatus) {
    const reservations = await this.adminService.getReservations(status);
    return {
      statusCode: 200,
      data: reservations,
    };
  }

  @Get('loans')
  async getLoans(
    @Query('status') status?: LoanStatus,
    @Query('overdue') overdue?: string,
  ) {
    const isOverdue = overdue === 'true';
    const loans = await this.adminService.getLoans(status, isOverdue);
    return {
      statusCode: 200,
      data: loans,
    };
  }

  @Post('circulation/checkout')
  async checkout(
    @Body()
    dto: {
      reservationCode?: string;
      copyBarcode?: string;
      userCode?: string;
    },
  ) {
    const result = await this.adminService.checkout(dto);
    return {
      statusCode: 201,
      ...result,
    };
  }

  @Post('circulation/return')
  async returnLoan(
    @Body()
    dto: {
      loanId?: string;
      loanCode?: string;
      barcode?: string;
    },
  ) {
    const result = await this.adminService.returnLoan(dto);
    return {
      statusCode: 200,
      ...result,
    };
  }
}
