import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PrismaService } from 'src/prisma/prisma.service'; // Đảm bảo đường dẫn này đúng với dự án của bạn
import { FilterPostDto } from './dto/filter-post.dto';

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  // POST-002: Tạo bài viết mới
  async create(authorId: number, createPostDto: CreatePostDto) {
  return this.prisma.post.create({
    data: {
      title: createPostDto.title,
      content: createPostDto.content,
      thumbnail: createPostDto.thumbnail, // <--- Link ảnh từ API Upload trả về
      status: createPostDto.status,
      // Kết nối với Category (đảm bảo categoryId là kiểu number)
      categoryId: createPostDto.categoryId,
      // Kết nối với User (người đăng bài)
      authorId: authorId,
    },
  });
}

  // POST-003 & POST-004: Tìm kiếm, phân trang và liệt kê công khai
  async findAll(query: FilterPostDto) {
    const { page = 1, limit = 10, search, categoryId } = query;
    const skip = (page - 1) * limit;

    // Xây dựng bộ lọc động
    const where: any = {
      status: true, // Chỉ lấy những bài đã public
    };

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    // Chạy song song: lấy dữ liệu và đếm tổng số bản ghi để tối ưu hiệu năng
    const [posts, totalItems] = await Promise.all([
      this.prisma.post.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          author: { select: { id: true, name: true, email: true } },
          category: { select: { id: true, name: true } },
        },
      }),
      this.prisma.post.count({ where }),
    ]);

    return {
      data: posts,
      meta: {
        totalItems,
        itemsPerPage: limit,
        currentPage: page,
        totalPages: Math.ceil(totalItems / limit),
      },
    };
  }

  // POST-004: Xem chi tiết bài viết
  async findOne(id: number) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true } },
        category: true,
      },
    });

    if (!post) {
      throw new NotFoundException(`Không tìm thấy bài viết có ID #${id}`);
    }

    return post;
  }

  // POST-002: Cập nhật bài viết
  async update(id: number, updatePostDto: UpdatePostDto) {
    // Kiểm tra tồn tại trước khi update
    await this.findOne(id);

    return this.prisma.post.update({
      where: { id },
      data: updatePostDto,
    });
  }

  // POST-002: Xóa bài viết
  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.post.delete({
      where: { id },
    });
  }
}