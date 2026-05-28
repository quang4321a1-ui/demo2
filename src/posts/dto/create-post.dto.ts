import { IsNotEmpty, IsString, IsOptional, IsInt, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger'; // --- [THÊM MỚI] ---

export class CreatePostDto {
  @ApiProperty({ 
    description: 'Tiêu đề của bài viết', 
    example: 'Giày Nike Air Max 2024' 
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ 
    description: 'Nội dung chi tiết bài viết', 
    example: 'Đây là mẫu giày mới nhất với công nghệ đệm khí...' 
  })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ 
    description: 'Đường dẫn ảnh (Lấy từ API upload trả về)', 
    required: false, 
    example: '/public/post-1716778123.jpg' 
  })
  @IsString()
  @IsOptional()
  thumbnail?: string;

  @ApiProperty({ 
    description: 'ID của danh mục bài viết', 
    example: 1 
  })
  @IsInt()
  @IsNotEmpty()
  categoryId: number;

  @ApiProperty({ 
    description: 'Trạng thái hiển thị (true: hiện, false: ẩn)', 
    default: true, 
    required: false 
  })
  @IsBoolean()
  @IsOptional()
  status?: boolean;
}