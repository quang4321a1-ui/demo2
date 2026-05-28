import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service'; // Đảm bảo đúng đường dẫn PrismaService
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  // PROD-001: Tạo sản phẩm
  async create(createProductDto: CreateProductDto) {
    return this.prisma.product.create({
      data: createProductDto,
    });
  }

  // PROD-002: Lấy toàn bộ danh sách sản phẩm
  async findAll() {
    return this.prisma.product.findMany({
      where: { status: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  // PROD-002: Xem chi tiết 1 sản phẩm
  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });
    if (!product) {
      throw new NotFoundException(`Sản phẩm với ID ${id} không tồn tại`);
    }
    return product;
  }
}