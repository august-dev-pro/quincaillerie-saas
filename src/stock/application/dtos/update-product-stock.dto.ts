import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsIn, IsPositive } from 'class-validator';

export class UpdateProductStockDto {
  @ApiProperty({
    description: 'Type de mise à jour du stock',
    example: 'add',
    enum: ['add', 'remove', 'set'],
  })
  @IsString()
  @IsIn(['add', 'remove', 'set'])
  type: 'add' | 'remove' | 'set';

  @ApiProperty({
    description: 'Quantité à ajouter, retirer ou définir',
    example: 50,
    minimum: 0,
  })
  @IsNumber()
  @IsPositive()
  quantity: number;
}
