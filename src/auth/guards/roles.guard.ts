import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { Role } from '../enums/role.enum';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Lấy danh sách các Roles yêu cầu từ Decorator @Roles() trên API hoặc Class
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Nếu API không định nghĩa @Roles, mặc định cho qua (Public đối với người đã đăng nhập)
    if (!requiredRoles) {
      return true;
    }

    // 2. Lấy thông tin User từ request (do AuthGuard giải mã token và gắn vào trước đó)
    const { user } = context.switchToHttp().getRequest();
    
    if (!user || !user.roleId) {
      throw new ForbiddenException('Không tìm thấy thông tin phân quyền của người dùng');
    }

    // 3. Kiểm tra xem roleId của User có nằm trong danh sách quyền hợp lệ không
    const hasRole = requiredRoles.includes(user.roleId);
    
    if (!hasRole) {
      throw new ForbiddenException('Bạn không có quyền thực hiện hành động này');
    }

    return true;
  }
}