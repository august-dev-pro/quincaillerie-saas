// import { Injectable } from '@nestjs/common';
// import { Product } from '../../domain/entities/product.entity';

// @Injectable()
// export class StockNotificationService {
//   constructor(private readonly emailService: EmailService) {}

//   async notifyLowStock(
//     products: Product[],
//     recipients: string[],
//   ): Promise<void> {
//     const lowStockProducts = products.filter((product) => product.isLowStock());

//     if (lowStockProducts.length > 0) {
//       const emailContent = this.generateLowStockEmail(lowStockProducts);

//       for (const recipient of recipients) {
//         await this.emailService.sendEmail({
//           to: recipient,
//           subject: 'Low Stock Alert',
//           body: emailContent,
//         });
//       }
//     }
//   }

//   private generateLowStockEmail(products: Product[]): string {
//     let emailBody = 'The following products are low in stock:\n\n';

//     products.forEach((product) => {
//       emailBody += `- ${product.getName()}: ${product.getQuantity()} units (Min Stock: ${product.getMinStock()})\n`;
//     });

//     return emailBody;
//   }
// }
