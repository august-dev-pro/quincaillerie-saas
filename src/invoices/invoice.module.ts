import { Module } from '@nestjs/common';
import { CoreModule } from '../core/core.module';

// Repositories

// Mappers
import { InvoiceMapper } from 'src/invoices/infrastructure/mappers/invoice.mapper';

// Use Cases
import { CreateInvoiceUseCase } from 'src/invoices/application/use-cases/create-invoice.use-case';
import { InvoiceRepository } from './infrastructure/repositories/prisma-invoice.repository';
import { UpdateInvoiceUseCase } from './application/use-cases/update-invoice.use-case';
import { InvoiceController } from './infrastructure/controller/invoice.controller';
import { DeleteInvoiceByIdUseCase } from './application/use-cases/delete-invoice-by-id.use-case';
import { FindAllInvoiceUseCase } from './application/use-cases/find-all-invoices.use-case';
import { FindInvoiceByIdUseCase } from './application/use-cases/find-invoice-by-id.use-case';

@Module({
  imports: [CoreModule],
  controllers: [InvoiceController],
  providers: [
    InvoiceMapper, // 👉 Ajoute cette ligne pour éviter l'erreur `this.mapper is undefined`
    CreateInvoiceUseCase,
    UpdateInvoiceUseCase,
    DeleteInvoiceByIdUseCase,
    FindAllInvoiceUseCase,
    FindInvoiceByIdUseCase,
    {
      provide: 'IInvoiceRepository',
      useClass: InvoiceRepository,
    },
  ],
  exports: ['IInvoiceRepository', InvoiceMapper],
})
export class InvoiceModule {}
