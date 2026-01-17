import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ISaleRepository } from 'src/sales/domain/ports/sale-repository.interface';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';
import { UpdateSaleDto } from '../dtos/update-sale.dto';
import { ProductSold } from 'src/sales/domain/entities/productSolt.entity';
import { Sale } from 'src/sales/domain/entities/Sale.entity';
import { ProductSoldDto } from '../dtos/create-sale.dto';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

@Injectable()
export class UpdateSaleUseCase {
  constructor(
    @Inject('ISaleRepository')
    private readonly saleRepository: ISaleRepository,
  ) {}

  async execute(saleId: string, dto: UpdateSaleDto): Promise<Sale> {
    // console.log(`Updating sale with ID: ${saleId}`, dto);

    // Vérifier si la vente existe
    const existingSale = await this.saleRepository.findById(saleId);

    if (!existingSale) {
      throw new NotFoundException(
        `Sale with ID ${saleId} does not exist !
         SALE_NOT_FOUND: ${saleId},`,
      );
    }

    // Mettre à jour les champs de la vente
    if (dto.clientId) existingSale.updateClient(dto.clientId);
    if (dto.totalAmount) existingSale.updateTotalAmount(dto.totalAmount);
    if (dto.paymentMethod) existingSale.updatePaymentMethod(dto.paymentMethod);
    if (dto.paymentStatus) existingSale.updatePaymentStatus(dto.paymentStatus);
    if (dto.products !== existingSale.getProducts())
      existingSale.updateProducts(dto.products);
    existingSale.setUpdatedAt(new Date());

    // Valider la vente mise à jour
    this.validateSaleUpdate(existingSale);

    // Persistance
    try {
      const newSale = await this.saleRepository.update(existingSale);
      console.log(`Sale with ID ${saleId} updated successfully`);
      return newSale;
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        console.error('Prisma error:', error.message);
        throw new BusinessRuleValidationException(
          'Database error occurred while updating sale',
          'DATABASE_ERROR',
          { details: error.message },
        );
      }
      throw error;
    }
  }
  private validateSaleUpdate(sale: any): void {
    // Exemple de validation métier : total de la vente doit être positif
    if (sale.getTotal() <= 0) {
      throw new BusinessRuleValidationException(
        'Total amount must be positive',
        'INVALID_TOTAL_AMOUNT',
      );
    }
  }
}
