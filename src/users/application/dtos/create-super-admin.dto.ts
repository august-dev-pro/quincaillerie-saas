import { IsString, IsEmail, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSuperAdminDto {
  @ApiProperty({ example: 'super@admin.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SuperAdmin123!' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'Super' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Admin' })
  @IsString()
  lastName: string;
}
