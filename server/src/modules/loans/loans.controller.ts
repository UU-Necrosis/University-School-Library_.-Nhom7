import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { LoansService } from './loans.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Get('my')
  async getMy(
    @CurrentUser() user: any,
    @Query('status') status?: string,
  ) {
    const data = await this.loansService.getMyLoans(user.id, status);
    return {
      statusCode: HttpStatus.OK,
      message: 'Lấy danh sách phiếu mượn thành công',
      data,
    };
  }

  @HttpCode(HttpStatus.OK)
  @Post(':id/renew')
  async renew(
    @CurrentUser() user: any,
    @Param('id') id: string,
  ) {
    const data = await this.loansService.renew(user.id, id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Gia hạn sách thành công thêm 7 ngày',
      data,
    };
  }
}
