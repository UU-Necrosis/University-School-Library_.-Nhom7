import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { BooksModule } from './modules/books/books.module';
import { ReservationsModule } from './modules/reservations/reservations.module';
import { LoansModule } from './modules/loans/loans.module';
import { FinesModule } from './modules/fines/fines.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    UsersModule,
    AuthModule,
    BooksModule,
    ReservationsModule,
    LoansModule,
    FinesModule,
    AdminModule,
  ],
})
export class AppModule {}
