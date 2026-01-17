// repositories/invoice.repository.ts
import { PrismaService } from 'src/core/infrastructure/prisma/prisma.service';
import { Invoice } from 'src/invoices/domain/entities/prisma-invoice.entity';
import { InvoiceRepositoryInterface } from 'src/invoices/domain/ports/invoice-repository.interface';
import { InvoiceMapper } from '../mappers/invoice.mapper';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';
import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
@Injectable()
export class InvoiceRepository implements InvoiceRepositoryInterface {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mapper: InvoiceMapper,
  ) {}
  async create(invoice: Invoice): Promise<Invoice> {
    const data = await this.mapper.toPersistence(invoice);
    const createdInvoice = await this.prisma.invoice.create({
      data,
    });
    return this.mapper.toDomain(createdInvoice);
  }

  async findById(id: string): Promise<Invoice | null> {
    const invoice = await this.prisma.invoice.findUnique({ where: { id } });
    if (!invoice) {
      throw new BusinessRuleValidationException('invoice not found');
    }
    return this.mapper.toDomain(invoice);
  }

  async update(id: string, invoice: any): Promise<Invoice> {
    // console.log('invoice passed to update function: ', invoice);

    const updatedInvoiceData = {
      totalNet: invoice.totalNet,
      paymentMethod: invoice.paymentMethod,
      amountPaid: invoice.amountPaid,
      tax: invoice.tax,
      discount: invoice.discount,
      change: invoice.change,
      issuedAt: invoice.issuedAt,
      userId: invoice.clientId,
      /*  ? {
            connect: { id: invoice.clientId },
          }
        : null, */
    };
    const updatedInvoice = await this.prisma.invoice.update({
      where: { id },
      data: updatedInvoiceData,
    });
    return this.mapper.toDomain(updatedInvoice);
  }

  async delete(id: string): Promise<void> {
    const deletedInvoice = await this.prisma.invoice.findUnique({
      where: { id: id },
    });
    try {
      await this.prisma.invoice.delete({ where: { id } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new BusinessRuleValidationException(
          'Cannot delete invoice as it is referenced in other records.',
        );
      }

      throw error;
    }
  }

  async findAll(options?: {
    page?: number | null;
    limit?: number | null;
    tenantId?: string | null;
    clientId?: string | null;
    date?: Date | null;
    minTotal?: number | null;
    saleId?: string | null;
    maxTotal?: number | null;
  }): Promise<{ total: number; invoices: Invoice[] }> {
    // Valeurs par défaut pour la pagination
    const page = options?.page && options.page > 0 ? options.page : 1;
    const limit = options?.limit && options.limit > 0 ? options.limit : 10;
    const skip = (page - 1) * limit;

    // Création des filtres dynamiques
    const where: any = {};

    if (options?.tenantId) {
      where.tenantId = options.tenantId;
    }

    if (options?.clientId) {
      where.clientId = options.clientId;
    }

    if (options?.date) {
      where.issuedAt = options.date; // Si tu veux filtrer par date exacte
    }

    if (options?.saleId) {
      where.saleId = options.saleId;
    }

    const minTotal =
      typeof options?.minTotal === 'number' && !isNaN(options.minTotal)
        ? options.minTotal
        : undefined;

    const maxTotal =
      typeof options?.maxTotal === 'number' && !isNaN(options.maxTotal)
        ? options.maxTotal
        : undefined;

    if (minTotal !== undefined || maxTotal !== undefined) {
      where.totalNet = {};
      if (minTotal !== undefined) {
        where.totalNet.gte = minTotal;
      }
      if (maxTotal !== undefined) {
        where.totalNet.lte = maxTotal;
      }

      // Supprime totalNet si aucun filtre valide
      if (Object.keys(where.totalNet).length === 0) {
        delete where.totalNet;
      }
    }

    // Récupération du nombre total de factures correspondant aux filtres
    const total = await this.prisma.invoice.count({ where });

    // Récupération des factures avec pagination et tri par date descendante
    const invoices = await this.prisma.invoice.findMany({
      where,
      skip,
      take: limit,
      orderBy: { issuedAt: 'desc' }, // Tri du plus récent au plus ancien
    });

    return {
      total,
      invoices: invoices.map((invoice) => this.mapper.toDomain(invoice)),
    };
  }
}
