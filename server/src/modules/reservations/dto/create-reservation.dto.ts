import { IsNotEmpty, IsString } from 'class-validator';

export class CreateReservationDto {
  @IsNotEmpty({ message: 'bookId không được để trống' })
  @IsString({ message: 'bookId phải là chuỗi ký tự' })
  bookId: string;
}
