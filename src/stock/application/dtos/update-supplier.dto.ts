import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEmail,
  IsPhoneNumber,
  IsBoolean,
} from 'class-validator';

export class UpdateSupplierDto {
  @ApiPropertyOptional({
    description: 'Nouveau nom du fournisseur',
    example: 'Quincaillerie Centrale Internationale',
    minLength: 1,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Nouvelle adresse email',
    example: 'contact-international@quincaillerie-centrale.fr',
    format: 'email',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'Nouveau numéro de téléphone',
    example: '+33687654321',
    format: 'phone',
  })
  @IsOptional()
  @IsPhoneNumber()
  phone?: string;

  @ApiPropertyOptional({
    description: 'Nouvelle adresse postale',
    example: "456 Avenue de l'Innovation, 69002 Lyon",
    minLength: 5,
    maxLength: 200,
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    description: "Statut d'activation du fournisseur",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
