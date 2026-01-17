import { ApiProperty } from '@nestjs/swagger';

export class ChangePasswordResponseDto {
  @ApiProperty({
    example: true,
    description: 'Indicates if the password was successfully changed',
  })
  success: boolean;

  @ApiProperty({
    example: '2024-01-02T15:30:00Z',
    description: 'Timestamp of the password change',
  })
  changedAt: Date;
}
