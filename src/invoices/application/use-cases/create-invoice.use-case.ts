import { Inject } from '@nestjs/common';
import { Invoice } from 'src/invoices/domain/entities/prisma-invoice.entity';
import { InvoiceRepositoryInterface } from 'src/invoices/domain/ports/invoice-repository.interface';

export class CreateInvoiceUseCase {
  constructor(
    @Inject('IInvoiceRepository')
    private readonly invoiceRepository: InvoiceRepositoryInterface,
  ) {}

  async createInvoice(data: any) {
    const reduce = data.totalNet + data.tax - data.discount;

    const change = data.amountPaid - reduce;
    const invoice = Invoice.create({
      saleId: data.saleId,
      totalNet: data.totalNet,
      paymentMethod: data.paymentMethod,
      amountPaid: data.amountPaid,
      change: change,
      discount: data.discount,
      tax: data.tax,
      clientId: data.clientId,
    });

    // Tu peux maintenant passer l'objet invoice créé à ton mapper ou repository
    return await this.invoiceRepository.create(invoice);
  }
}
