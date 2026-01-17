import { IsString, IsOptional, IsDateString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateTenantDto {
  @ApiPropertyOptional({
    example: 'Quincaillerie Centrale',
    description: 'Nom de la quincaillerie',
  })
  @IsOptional()
  @IsString({ message: 'Le nom doit être une chaîne de caractères' })
  name?: string;

  @ApiPropertyOptional({
    example: '123 Rue Principale, Bondoukou',
    description: 'Adresse physique',
  })
  @IsOptional()
  @IsString({ message: "L'adresse doit être une chaîne de caractères" })
  address?: string;

  @ApiPropertyOptional({
    example: '+2250101234567',
    description: 'Numéro de téléphone',
  })
  @IsOptional()
  @IsString({ message: 'Le téléphone doit être une chaîne de caractères' })
  phone?: string;

  @ApiPropertyOptional({
    example: '2025-12-31T23:59:59Z',
    description: "Date d'expiration de l'abonnement",
  })
  @IsOptional()
  @IsDateString(
    {},
    {
      message: "La date d'expiration doit être au format ISO 8601",
    },
  )
  subscriptionExpiresAt?: Date;
}
