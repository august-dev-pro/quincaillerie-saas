import { User } from '../entities/user.entity';

export interface IUserRepository {
  save(user: User): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByTenantId(tenantId: string): Promise<User[]>;
  update(user: User): Promise<User>;
  delete(id: string): Promise<void>;
  findAll(filters: {
    page?: number | null;
    limit?: number | null;
    tenantId?: string | null;
    date?: Date | null;
  }): Promise<User[]>;
}
