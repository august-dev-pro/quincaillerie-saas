import { Inject, Injectable } from '@nestjs/common';
import { Invoice } from 'src/invoices/domain/entities/prisma-invoice.entity';
import { InvoiceRepositoryInterface } from 'src/invoices/domain/ports/invoice-repository.interface';

@Injectable()
export class FindAllInvoiceUseCase {
  constructor(
    @Inject('IInvoiceRepository')
    private readonly invoiceRepository: InvoiceRepositoryInterface,
  ) {}

  execute(options?: {
    page?: number | null;
    limit?: number | null;
    client?: string | null;
    cashierId?: string | null;
    date?: Date | null;
    minTotal?: number | null;
    saleId: string | null;
    maxTotal?: number | null;
  }): Promise<{ total: number; invoices: Invoice[] }> {
    return this.invoiceRepository.findAll(options);
  }
}
