import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Post()
  async create(
    @CurrentUser() user: any,
    @Body() createDto: CreateReservationDto,
  ) {
    const data = await this.reservationsService.create(user.id, createDto);
    return {
      statusCode: HttpStatus.CREATED,
      message:
        data.type === 'HOLD_PICKUP'
          ? 'Đặt giữ chỗ sách thành công trong 48 giờ'
          : 'Đăng ký vào hàng đợi thành công',
      data,
    };
  }

  @Get('my')
  async getMy(@CurrentUser() user: any) {
    const data = await this.reservationsService.getMyReservations(user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Lấy danh sách phiếu đặt trước thành công',
      data,
    };
  }

  @Patch(':id/cancel')
  async cancel(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    const data = await this.reservationsService.cancel(user.id, id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Hủy phiếu đặt trước thành công, đã giải phóng bản sao trên kệ',
      data,
    };
  }
}
