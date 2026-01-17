import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service';
import { Sale } from '../../domain/entities/Sale.entity';
import { SaleMapper } from '../mappers/sale.mapper';
import { ISaleRepository } from '../../domain/ports/sale-repository.interface';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';
import { Prisma } from '@prisma/client';

@Injectable()
export class PrismaSaleRepository implements ISaleRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mapper: SaleMapper,
  ) {}

  async create(sale: Sale): Promise<Sale> {
    await this.validateRelations(sale);
    const data = await this.mapper.toPersistence(sale);
    // console.log('data to persoiste: ', data);

    const createdSale = await this.prisma.sale.create({
      data: data,
      include: {
        cashier: true,
        products: {
          include: {
            product: true,
          },
        },
        // invoices: true,
      },
    });

    const saleWithFlattenedProducts = {
      ...createdSale,
      products: createdSale.products.map((p) => ({
        id: p.id,
        productId: p.product.id,
        name: p.product.name,
        sellingPrice: p.product.sellingPrice,
        quantity: p.quantity,
        price: p.price,
        totalAmount: p.totalAmount,
      })),
    };

    return this.mapper.toDomain(saleWithFlattenedProducts); // Conversion en entité domaine
  }

  async update(newSale: Sale): Promise<Sale> {
    // console.log('new sale to update: ', newSale);

    // Vérification si la vente existe
    const saleId = newSale.getId();
    const tenantId = newSale.getTenantId();
    const cashierId = newSale.getCashierId();
    const products = newSale.getProducts();
    const amount = newSale.getFrontTotalAmount();
    // console.log('amount: ', amount);

    this.validateRelations(newSale);

    // Vérifiez si le tenant existe
    /*   if (newSale) {
      const tenantExists = await this.prisma.tenant.findUnique({
        where: { id: tenantId },
      });
      if (!tenantExists) {
        throw new BusinessRuleValidationException(
          `Tenant with ID ${tenantId} does not exist.`,
        );
      }

      // Vérifiez si le cashier existe
      const cashierExists = await this.prisma.user.findUnique({
        where: { id: cashierId },
      });
      if (!cashierExists) {
        throw new BusinessRuleValidationException(
          `Cashier with ID ${cashierId} does not exist.`,
        );
      }
    } */

    if (products) {
      // Vérifiez si chaque produit existe
      for (const product of products) {
        const productExists = await this.prisma.product.findUnique({
          where: { id: product.productId },
        });
        if (!productExists) {
          throw new BusinessRuleValidationException(
            `Product with ID ${product.productId} does not exist.`,
          );
        }
      }

      // Supprimer les produits associés à la vente
      await this.prisma.productSold.deleteMany({
        where: { saleId: saleId },
      });

      // Ajouter les nouveaux produits
      /*  const productsSolded = products.map((product) => ({
        saleId: newSale.getId(),
        productId: product.productId,
        quantity: product.quantity,
        price: product.price,
      }));

      await this.prisma.productSold.createMany({
        data: productsSolded,
      }); */
    }

    const data = await this.mapper.toPersistence(newSale);

    // Log des données pour vérification
    // console.log('Data to update:', JSON.stringify(data));

    try {
      // Mise à jour des données
      const updatedSale = await this.prisma.sale.update({
        where: { id: saleId },
        data,
        include: {
          products: true, // Inclure les produits mis à jour dans la réponse
        },
      });

      // Retourne l'entité mise à jour
      return this.mapper.toDomain(updatedSale);
    } catch (error) {
      console.error('Prisma update error:', error);
      throw new BusinessRuleValidationException(
        'Failed to update sale. Please check the data and relationships.',
      );
    }
  }

  async updatePayment(saleId: string, amountPaid: number): Promise<Sale> {
    const sale = await this.prisma.sale.findUnique({ where: { id: saleId } });

    if (!sale) {
      throw new NotFoundException('Sale not found');
    }

    const updatedSale = await this.prisma.sale.update({
      where: { id: saleId },
      data: {
        paymentStatus: amountPaid >= sale.totalAmount ? 'complete' : 'partial',
      },
      include: {
        client: true,
        cashier: true,
      },
    });

    return this.mapper.toDomain(updatedSale);
  }

  async findById(saleId: string): Promise<Sale | null> {
    const sale = await this.prisma.sale.findUnique({
      where: { id: saleId },
      include: {
        client: true,
        cashier: true,
        products: true,
      },
    });

    if (!sale) {
      throw new BusinessRuleValidationException('Sale not found');
    }

    return this.mapper.toDomain(sale);
  }

  async findAll(options?: {
    page?: number | null;
    limit?: number | null;
    tenantId?: string | null;
    cashierId?: string | null;
    date?: Date | null;
    minTotal?: number | null; // Montant minimum
    maxTotal?: number | null; // Montant maximum
  }): Promise<{
    total: number;
    sales: Sale[];
  }> {
    const { tenantId, cashierId, date, minTotal, maxTotal, page, limit } =
      options || {};

    // Construire dynamiquement les conditions pour le filtre
    const filters: Record<string, any> = {};
    if (tenantId) filters.tenantId = tenantId;
    if (cashierId) filters.cashierId = cashierId;
    if (date) {
      // Filtrer par date (par exemple, pour une journée spécifique)
      filters.date = {
        gte: new Date(date.setHours(0, 0, 0, 0)), // Début de la journée
        lt: new Date(date.setHours(23, 59, 59, 999)), // Fin de la journée
      };
    }
    if (minTotal) filters.total = { ...(filters.total || {}), gte: minTotal };
    if (maxTotal) filters.total = { ...(filters.total || {}), lte: maxTotal };

    // Si page et limit ne sont pas fournis, récupérer tous les résultats
    const take = limit || undefined;
    const skip = page && limit ? (page - 1) * limit : undefined;

    const [total, sales] = await Promise.all([
      this.prisma.sale.count({ where: filters }),
      this.prisma.sale.findMany({
        where: filters,
        take,
        skip,
        include: {
          client: true,
          cashier: true,
          products: true,
          invoices: true,
          tenant: true,
        },
        orderBy: { date: 'desc' },
      }),
    ]);

    return {
      total,
      sales: sales.map((sale) => this.mapper.toDomain(sale)),
    };
  }

  async delete(saleId: string): Promise<void> {
    const sale = await this.prisma.sale.findUnique({ where: { id: saleId } });
    try {
      // Supprimer les produits liés à cette vente
      await this.prisma.productSold.deleteMany({ where: { saleId } });

      // Supprimer les paiements liés à cette vente (si applicable)
      /*       await this.prisma.payment.deleteMany({ where: { saleId } });
       */
      // Supprimer la vente
      await this.prisma.sale.delete({ where: { id: saleId } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new BusinessRuleValidationException(
          'Cannot delete sale as it is referenced in other records.',
        );
      }

      throw error;
    }
  }

  async validateRelations(sale: Sale) {
    // console.log('sale send to validation: ', sale);

    // Vérification du client
    const clientId = sale.getClientId();
    if (clientId) {
      const clientExists = await this.prisma.user.findUnique({
        where: { id: clientId },
      });
      if (!clientExists) {
        throw new BusinessRuleValidationException(
          `Client with ID ${clientId} does not exist.`,
        );
      }
    }

    // Vérification du caissier
    const cashierId = sale.getCashierId();
    const cashierExists = await this.prisma.user.findUnique({
      where: { id: cashierId },
      select: { id: true }, // Optimisation si seules les IDs sont nécessaires
    });
    if (!cashierExists) {
      throw new BusinessRuleValidationException(
        `Cashier with ID ${cashierId} does not exist.`,
      );
    }

    // Vérification des produits
    const productIds = sale.getProducts().map((product) => product.productId);

    // Récupérer les produits complets
    const existingProducts = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    // Extraire les IDs des produits existants
    const existingProductIds = new Set(existingProducts.map((p) => p.id));

    // Vérifier les produits invalides
    const invalidProducts = productIds.filter(
      (id) => !existingProductIds.has(id),
    );
    if (invalidProducts.length > 0) {
      throw new BusinessRuleValidationException(
        `The following products do not exist: ${invalidProducts.join(', ')}`,
      );
    }

    // Calculer le prix total basé sur les données réelles
    const totalAmountFromBackend = sale.getProducts().reduce((sum, product) => {
      const realProduct = existingProducts.find(
        (p) => p.id === product.productId,
      );
      if (!realProduct) return sum;

      const realPrice = realProduct.sellingPrice.toNumber(); // Prix réel depuis la base
      const quantity = product.quantity; // Quantité envoyée par le front
      return sum + realPrice * quantity;
    }, 0);

    // Comparer le total calculé avec le total envoyé (si nécessaire)
    if (sale.getFrontTotalAmount() !== totalAmountFromBackend) {
      throw new BusinessRuleValidationException(
        `The total amount is inconsistent. Expected ${totalAmountFromBackend}, but got ${sale.getFrontTotalAmount()}.`,
      );
    }
    // Si tout est valide, la méthode se termine sans erreur
  }
}
