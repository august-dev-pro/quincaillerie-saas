import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEmail, IsPhoneNumber } from 'class-validator';

export class CreateSupplierDto {
  @ApiProperty({
    description: 'Nom du fournisseur',
    example: 'Quincaillerie Centrale',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Adresse email du fournisseur',
    example: 'contact@quincaillerie-centrale.fr',
    format: 'email',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Numéro de téléphone du fournisseur',
    example: '+33612345678',
    format: 'phone',
  })
  @IsString()
  @IsPhoneNumber()
  phone: string;

  @ApiProperty({
    description: 'Adresse postale du fournisseur',
    example: "123 Rue de l'Industrie, 75001 Paris",
    minLength: 5,
    maxLength: 200,
  })
  @IsString()
  @IsNotEmpty()
  address: string;
}
