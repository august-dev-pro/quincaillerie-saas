import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';
import { InvoiceRepositoryInterface } from 'src/invoices/domain/ports/invoice-repository.interface';

@Injectable()
export class DeleteInvoiceByIdUseCase {
  constructor(
    @Inject('IInvoiceRepository')
    private readonly invoiceRepository: InvoiceRepositoryInterface,
  ) {}

  async execute(id: string): Promise<void> {
    const deletedInvoice = await this.invoiceRepository.findById(id);
    if (!deletedInvoice) {
      throw new BusinessRuleValidationException(
        `Sale with ID ${id} does not exist`,
        'SALE_NOT_FOUND',
        { id },
      );
    }
    return await this.invoiceRepository.delete(id);
  }
}
