import { Resource } from '@prisma/client';
import { Type } from 'class-transformer';
import { ArrayUnique, IsEnum, IsString, MinLength, ValidateNested } from 'class-validator';

export enum Action {
  CREATE = 'CREATE',
  SHOW = 'SHOW',
  READ = 'READ',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE'
}
export class PermissionDto {
  @IsEnum(Resource)
  resource: Resource;

  @IsEnum(Action, { each: true })
  @ArrayUnique()
  actions: Action[];
}

export class CreateRoleDto {
  @IsString()
  @MinLength(3)
  name: string;

  @ValidateNested({ each: true })
  @Type(() => PermissionDto)
  permissions: PermissionDto[];
}