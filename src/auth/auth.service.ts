import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service'; // Đảm bảo bạn đã tạo PrismaService kết nối DB
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const userExist = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (userExist) {
      throw new ConflictException('Email này đã được sử dụng!');
    }

    // Mã hóa mật khẩu công phu trước khi lưu
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // Mặc định gán Role 'USER' khi đăng ký (Tìm ID của Role 'USER')
    const userRole = await this.prisma.role.findUnique({ where: { name: 'USER' } });

    const newUser = await this.prisma.user.create({
      data: {
        email: dto.email,
        name: dto.name,
        password: hashedPassword,
        roleId: userRole?.id || 1,
      },
      select: { id: true, name: true, email: true, createdAt: true }, // Không trả về password
    });

    return { message: 'Đăng ký tài khoản thành công', user: newUser };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ 
      where: { email: dto.email },
      include: { role: true } 
    });
    
    if (!user) {
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
    }

    // Payload đính kèm vào Token JWT
    const payload = { sub: user.id, email: user.email, role: user.role.name, roleId: user.roleId };
    const accessToken = await this.jwtService.signAsync(payload);
    return {
      message: 'Đăng nhập thành công',
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}