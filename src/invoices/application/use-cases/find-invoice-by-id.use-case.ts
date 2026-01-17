import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';
import { Invoice } from 'src/invoices/domain/entities/prisma-invoice.entity';
import { InvoiceRepositoryInterface } from 'src/invoices/domain/ports/invoice-repository.interface';

@Injectable()
export class FindInvoiceByIdUseCase {
  constructor(
    @Inject('IInvoiceRepository')
    private readonly invoiceRepository: InvoiceRepositoryInterface,
  ) {}

  async execute(id: string): Promise<Invoice | null> {
    const invoice = await this.invoiceRepository.findById(id);
    if (!invoice) {
      throw new NotFoundException(`invoice id: ${id} not found`);
    }
    return invoice;
  }
}
