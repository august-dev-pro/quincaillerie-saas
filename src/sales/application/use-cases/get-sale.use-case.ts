import { Inject, Injectable } from '@nestjs/common';

import { ISaleRepository } from '../../domain/ports/sale-repository.interface';

import {
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Sale } from 'src/sales/domain/entities/Sale.entity';

@Injectable()
export class GetSaleUseCase {
  constructor(
    @Inject('ISaleRepository')
    private readonly saleRepository: ISaleRepository,
  ) {}

  async getById(saleId: string): Promise<Sale> {
    try {
      const sale = await this.saleRepository.findById(saleId);

      if (!sale) {
        throw new NotFoundException(`Sale with ID ${saleId} not found`);
      }

      return sale;
    } catch (error) {
      throw new InternalServerErrorException(
        `Error retrieving sale: ${error.message}`,
      );
    }
  }

  async getAll(filters?: {
    page?: number | null;
    limit?: number | null;
    tenantId?: string | null;
    cashierId?: string | null;
    date?: Date | null;
    minTotal?: number | null;
    maxTotal?: number | null;
  }): Promise<{ total: number; sales: Sale[] }> {
    try {
      return await this.saleRepository.findAll(filters);
    } catch (error) {
      throw new InternalServerErrorException(
        `Error retrieving sales: ${error.message}`,
      );
    }
  }
}
