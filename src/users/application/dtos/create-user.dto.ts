import {
  IsString,
  IsEmail,
  IsEnum,
  IsArray,
  IsOptional,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../domain/enums/role.enum';
import { Permission } from '../../domain/enums/permission.enum';

export class CreateUserDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'Email address of the user',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'Password@123',
    description: 'User password (minimum 8 characters)',
  })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({
    example: 'John',
    description: 'First name of the user',
  })
  @IsString()
  firstName: string;

  @ApiProperty({
    example: 'Doe',
    description: 'Last name of the user',
  })
  @IsString()
  lastName: string;

  @ApiProperty({
    enum: UserRole,
    example: UserRole.CUSTOMER,
    description: 'Role of the user',
  })
  @IsEnum(UserRole)
  role: UserRole;

  @ApiProperty({
    enum: Permission,
    isArray: true,
    example: [Permission.VIEW_PRODUCTS, Permission.VIEW_SALES],
    description: 'List of user permissions',
  })
  @IsArray()
  @IsEnum(Permission, { each: true })
  permissions: Permission[];

  @ApiProperty({
    required: false,
    example: 'tenant-123',
    description: 'ID of the tenant (optional)',
  })
  @IsOptional()
  @IsString()
  tenantId?: string;
}
