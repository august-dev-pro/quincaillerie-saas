import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ISaleRepository } from 'src/sales/domain/ports/sale-repository.interface';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';

@Injectable()
export class DeleteSaleUseCase {
  private readonly logger = new Logger(DeleteSaleUseCase.name); // Logger pour l'utilisation

  constructor(
    @Inject('ISaleRepository')
    private readonly saleRepository: ISaleRepository,
  ) {}

  async execute(saleId: string): Promise<void> {
    try {
      // Vérifier si la vente existe
      const sale = await this.saleRepository.findById(saleId);
      if (!sale) {
        this.logger.warn(`Sale with ID ${saleId} not found`);
        throw new NotFoundException(
          `Sale with ID ${saleId} does not exist ${saleId}`,
        );
      }

      // Suppression de la vente
      await this.saleRepository.delete(saleId);
      this.logger.log(`Sale with ID ${saleId} deleted successfully`);
    } catch (error) {
      this.logger.error(
        `Error deleting sale with ID ${saleId}: ${error.message}`,
        error.stack,
      );
      throw new BusinessRuleValidationException(
        'error current in deleted sale',
        error.message,
        error.stack,
      ); // Rejeter l'erreur après l'avoir logguée
    }
  }
}
