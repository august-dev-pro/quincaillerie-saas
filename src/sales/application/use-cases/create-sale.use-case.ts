import { Inject, Injectable, Logger } from '@nestjs/common';
import { BusinessRuleValidationException } from 'src/core/domain/exceptions/business-rule-validation.exception';
import { CreateSaleDto } from '../dtos/create-sale.dto';
import { ISaleRepository } from 'src/sales/domain/ports/sale-repository.interface';
import { ProductSold } from 'src/sales/domain/entities/productSolt.entity';
import { CreateInvoiceUseCase } from 'src/invoices/application/use-cases/create-invoice.use-case';
import { UniqueEntityID } from 'src/core/domain/value-objects/id.value-object';
import { Sale } from 'src/sales/domain/entities/Sale.entity';

@Injectable()
export class CreateSaleUseCase {
  private readonly logger = new Logger(CreateSaleUseCase.name); // Logger pour l'utilisation

  constructor(
    @Inject('ISaleRepository')
    private readonly saleRepository: ISaleRepository,
    private readonly createInvoiceUseCase: CreateInvoiceUseCase,
  ) {}

  async execute(dto: any): Promise<any> {
    try {
      // Validate payment method
      const validPaymentMethods = ['cash', 'credit_card', 'mobile_payment'];
      if (!validPaymentMethods.includes(dto.paymentMethod)) {
        throw new BusinessRuleValidationException(
          `Invalid payment method: ${dto.paymentMethod}`,
          'INVALID_PAYMENT_METHOD',
          { paymentMethod: dto.paymentMethod },
        );
      }

      // Validate products
      if (!dto.products || dto.products.length === 0) {
        throw new BusinessRuleValidationException(
          'A sale must include at least one product',
          'NO_PRODUCTS_IN_SALE',
        );
      }

      // Validation des prix et des quantités des produits
      for (const product of dto.products) {
        if (product.quantity <= 0) {
          throw new BusinessRuleValidationException(
            `Invalid quantity for product ID ${product.productId}`,
            'INVALID_PRODUCT_QUANTITY',
            { id: product.productId, quantity: product.quantity },
          );
        }
        if (product.price <= 0) {
          throw new BusinessRuleValidationException(
            `Invalid price for product ID ${product.productId}`,
            'INVALID_PRODUCT_PRICE',
            { id: product.productId, price: product.price },
          );
        }
      }

      // Map DTO to Sale entity
      const saleEntity = Sale.create({
        paymentMethod: dto.paymentMethod,
        cashierId: dto.cashierId,
        tenantId: dto.tenantId,
        paymentStatus: 'pending',
        totalAmount: dto.totalAmount,
        products: dto.products,
        createdAt: new Date(),
        updatedAt: new Date(),
        clientId: dto.clientId,
      });

      // Save sale
      const createdSale = await this.saleRepository.create(saleEntity);
      this.logger.log(
        `Sale with ID ${createdSale.getId()} created successfully`,
      );

      // Génération automatique de la facture
      const invoice = await this.createInvoiceUseCase.createInvoice({
        saleId: createdSale.getId(),
        clientId: createdSale.getClientId(),
        totalNet: createdSale.getTotalAmount(),
        paymentMethod: createdSale.getPaymentMethod(),
        products: createdSale.getProducts(),
        amountPaid: dto.amountPaid,
        tax: dto.tax,
        discount: dto.discount,
      });

      this.logger.log(`Invoice created for Sale ID ${createdSale.getId()}`);

      return { createdSale: createdSale, invoice: invoice };
    } catch (error) {
      this.logger.error(
        'Error during sale creation:',
        error.message,
        error.stack,
      );
      throw error; // Rejeter l'erreur après l'avoir logguée
    }
  }
}
