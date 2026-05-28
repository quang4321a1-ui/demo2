import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { PrismaModule } from 'src/prisma/prisma.module'; // <-- Thêm dòng này

@Module({
  imports: [PrismaModule], // <-- Thêm PrismaModule vào mảng imports
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}