import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Invoice } from 'src/invoices/domain/entities/prisma-invoice.entity';
import { InvoiceRepositoryInterface } from 'src/invoices/domain/ports/invoice-repository.interface';
import { UpdateInvoiceDto } from '../dtos/update-invoice.dto';

@Injectable()
export class UpdateInvoiceUseCase {
  constructor(
    @Inject('IInvoiceRepository')
    private readonly invoiceRepository: InvoiceRepositoryInterface,
  ) {}

  async execute(
    id: string,
    updateInvoiceDto: UpdateInvoiceDto,
  ): Promise<Invoice> {
    const change = 14.567;
    const newinvoice = Invoice.create({
      saleId: updateInvoiceDto.saleId,
      totalNet: updateInvoiceDto.totalNet,
      paymentMethod: updateInvoiceDto.paymentMethod,
      amountPaid: updateInvoiceDto.amountPaid,
      change: change,
      discount: updateInvoiceDto.discount,
      tax: updateInvoiceDto.tax,
      clientId: updateInvoiceDto.clientId,
    });
    const invoice = await this.invoiceRepository.update(id, newinvoice);

    if (!invoice) {
      throw new NotFoundException(`Facture avec ID ${id} introuvable.`);
    }

    return invoice;
  }
}
