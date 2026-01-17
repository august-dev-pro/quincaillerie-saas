import { Sale } from '../entities/Sale.entity';

export interface ISaleRepository {
  create(sale: Sale): Promise<Sale>;
  updatePayment(saleId: string, amountPaid: number): Promise<Sale>;
  findById(saleId: string): Promise<Sale | null>;
  update(newSale: Sale): Promise<Sale>;
  delete(id: string): Promise<void>;
  findAll(options?: {
    page?: number | null;
    limit?: number | null;
    tenantId?: string | null;
    cashierId?: string | null;
    date?: Date | null;
    minTotal?: number | null; // Montant minimum
    maxTotal?: number | null; // Montant maximum
  }): Promise<{ total: number; sales: Sale[] }>;
}
