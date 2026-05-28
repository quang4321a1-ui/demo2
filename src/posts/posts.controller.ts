import { 
  Controller, Get, Post, Body, Patch, Param, Delete, 
  Query, UseGuards, Req, ParseIntPipe,
  UseInterceptors, UploadedFile, BadRequestException // Thêm BadRequestException
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { FilterPostDto } from './dto/filter-post.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/role.enum';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';

import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@ApiTags('Posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}
  
  // --- [SỬA LẠI HÀM NÀY ĐỂ FIX LỖI 400 BUFFER] ---
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Upload ảnh thumbnail (MEDIA-001)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseGuards(AuthGuard)
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads', 
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `post-${uniqueSuffix}${ext}`);
        },
      }),
      // Kiểm tra loại file tại đây thay vì dùng ParseFilePipe
      fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(jpg|jpeg|png|webp)$/)) {
          return cb(new BadRequestException('Chỉ cho phép upload file ảnh (jpg, jpeg, png, webp)!'), false);
        }
        cb(null, true);
      },
      limits: {
        fileSize: 1024 * 1024 * 5, // Giới hạn 5MB
      },
    }),
  )
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn file để upload');
    }
    return {
      imageUrl: `/public/${file.filename}`, 
    };
  }
  // ------------------------------------------------

  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Tạo bài viết mới' })
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.USER) 
  @Post()
  create(@Req() req: any, @Body() createPostDto: CreatePostDto) {
    const userId = req.user.sub; 
    return this.postsService.create(userId, createPostDto);
  }

  @ApiOperation({ summary: 'Lấy danh sách bài viết công khai' })
  @Get()
  findAll(@Query() query: FilterPostDto) {
    return this.postsService.findAll(query);
  }

  @ApiOperation({ summary: 'Xem chi tiết một bài viết' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.findOne(id);
  }

  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Cập nhật bài viết' })
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.USER) 
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number, 
    @Body() updatePostDto: UpdatePostDto
  ) {
    return this.postsService.update(id, updatePostDto);
  }

  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Xóa bài viết (Chỉ dành cho ADMIN)' })
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN) 
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.remove(id);
  }
}