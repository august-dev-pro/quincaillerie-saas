import { Injectable } from '@nestjs/common';
import { Invoice } from 'src/invoices/domain/entities/prisma-invoice.entity';

@Injectable()
export class InvoiceMapper {
  // Converts Invoice entity to persistence format
  toPersistence(invoice: Invoice): any {
    // console.log('invoice in the mapper: ', invoice);

    if (!invoice || typeof invoice.toJSON !== 'function') {
      console.error('Invalid invoice object:', invoice);
      throw new Error('Invoice object is not valid or missing toJSON()');
    }

    const invoiceJson = invoice.toJSON();

    // Calcul des champs dérivés si nécessaire
    const totalNet =
      invoiceJson.totalNet || invoiceJson.amountPaid - invoiceJson.change;
    const change = invoiceJson.change || invoiceJson.amountPaid - totalNet;

    return {
      id: invoiceJson.id,
      saleId: invoiceJson.saleId,
      paymentMethod: invoiceJson.paymentMethod,
      discount: invoiceJson.discount || 0,
      tax: invoiceJson.tax || 0,
      totalNet: totalNet,
      amountPaid: invoiceJson.amountPaid,
      change: change < 0 ? 0 : change, // Assurez que le rendu de monnaie n'est pas négatif
      issuedAt: invoiceJson.issuedAt || new Date(),
      userId: invoiceJson.userId || null,
    };
  }

  // Converts persistence record to Invoice domain entity
  toDomain(record: any): Invoice {
    return Invoice.create({
      id: record.id,
      saleId: record.saleId,
      discount: record.discount,
      tax: record.tax,
      totalNet: record.totalNet,
      paymentMethod: record.paymentMethod,
      amountPaid: record.amountPaid,
      change: record.change,
      issuedAt: new Date(record.issuedAt),
      clientId: record.userId,
    });
  }
}
