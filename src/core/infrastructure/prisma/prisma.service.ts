import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(config: ConfigService) {
    const url = config.get<string>('DATABASE_URL');

    super({
      datasources: {
        db: { url },
      },
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async cleanDatabase() {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('cleanDatabase not available in production');
    }

    // Désactiver les contraintes de clé étrangère pour PostgreSQL
    await this
      .$executeRaw`ALTER TABLE users DROP CONSTRAINT IF EXISTS users_tenant_id_fkey`;

    // Supprimer toutes les données des tables
    await this.user.deleteMany();
    await this.tenant.deleteMany();

    // Réactiver les contraintes
    await this
      .$executeRaw`ALTER TABLE users ADD CONSTRAINT users_tenant_id_fkey 
      FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE SET NULL ON UPDATE CASCADE`;
  }

  async getTableNames(): Promise<string[]> {
    const tables = await this.$queryRaw<
      Array<{ tablename: string }>
    >`SELECT tablename FROM pg_tables WHERE schemaname='public'`;

    return tables.map(({ tablename }) => tablename);
  }
}
