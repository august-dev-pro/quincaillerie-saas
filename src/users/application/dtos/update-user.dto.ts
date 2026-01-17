import { IsString, IsOptional, IsEnum, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Permission } from 'src/users/domain/enums/permission.enum';
import { UserRole } from 'src/users/domain/enums/role.enum';

export class UpdateUserDto {
  @ApiProperty({
    required: false,
    example: 'John',
    description: 'First name of the user',
  })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({
    required: false,
    example: 'Doe',
    description: 'Last name of the user',
  })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({
    required: false,
    enum: UserRole,
    example: UserRole.TENANT_USER,
    description: 'Role of the user',
  })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @ApiProperty({
    required: false,
    enum: Permission,
    isArray: true,
    example: [Permission.VIEW_PRODUCTS, Permission.VIEW_SALES],
    description: 'List of user permissions',
  })
  @IsOptional()
  @IsArray()
  @IsEnum(Permission, { each: true })
  permissions?: Permission[];
}
