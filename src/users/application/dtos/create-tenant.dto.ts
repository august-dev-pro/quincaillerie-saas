import { IsString, IsNotEmpty, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTenantDto {
  @ApiProperty({
    example: 'Quincaillerie Centrale',
    description: 'Nom de la quincaillerie',
  })
  @IsString({ message: 'Le nom doit être une chaîne de caractères' })
  @IsNotEmpty({ message: 'Le nom est requis' })
  name: string;

  @ApiProperty({
    example: '123 Rue Principale, Bondoukou',
    description: 'Adresse physique',
  })
  @IsString({ message: "L'adresse doit être une chaîne de caractères" })
  @IsNotEmpty({ message: "L'adresse est requise" })
  address: string;

  @ApiProperty({
    example: '+2250101234567',
    description: 'Numéro de téléphone',
  })
  @IsString({ message: 'Le téléphone doit être une chaîne de caractères' })
  @IsNotEmpty({ message: 'Le téléphone est requis' })
  phone: string;

  @ApiProperty({
    example: '2025-12-31T23:59:59Z',
    description: "Date d'expiration de l'abonnement",
  })
  @IsDateString(
    {},
    {
      message:
        "La date d'expiration doit être au format ISO 8601 (ex: 2025-12-31T23:59:59Z)",
    },
  )
  subscriptionExpiresAt: Date;
}
