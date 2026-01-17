// repositories/interfaces/invoice-repository.interface.ts

import { UpdateInvoiceDto } from 'src/invoices/application/dtos/update-invoice.dto';
import { Invoice } from '../entities/prisma-invoice.entity';

export interface InvoiceRepositoryInterface {
  create(invoice: Invoice): Promise<Invoice>;
  findById(id: string): Promise<Invoice | null>;
  update(id: string, invoice: Invoice): Promise<Invoice>;
  delete(id: string): Promise<void>;
  findAll(options?: {
    page?: number | null;
    limit?: number | null;
    tenantId?: string | null;
    clientId?: string | null;
    date?: Date | null;
    minTotal?: number | null; // Montant minimum
    saleId?: string;
    maxTotal?: number | null; // Montant maximum
  }): Promise<{ total: number; invoices: Invoice[] }>;
}
