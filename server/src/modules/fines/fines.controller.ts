import { Controller, Get, UseGuards, HttpStatus } from '@nestjs/common';
import { FinesService } from './fines.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('fines')
export class FinesController {
  constructor(private readonly finesService: FinesService) {}

  @Get('my')
  async getMy(@CurrentUser() user: any) {
    const data = await this.finesService.getMyFines(user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Lấy thông tin phí phạt thành công',
      data,
    };
  }
}
