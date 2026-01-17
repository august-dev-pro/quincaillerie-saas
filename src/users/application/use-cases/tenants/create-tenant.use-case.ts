import { Inject, Injectable } from '@nestjs/common';
import { ITenantRepository } from '../../../domain/ports/tenant.repository.port';
import { Tenant } from '../../../domain/entities/tenant.entity';
import { ConflictException } from '@nestjs/common';
import { CreateTenantDto } from '../../dtos/create-tenant.dto';

@Injectable()
export class CreateTenantUseCase {
  constructor(
    @Inject('ITenantRepository')
    private readonly tenantRepository: ITenantRepository,
  ) {}

  async execute(dto: CreateTenantDto): Promise<Tenant> {
    const existingTenant = await this.tenantRepository.findByName(dto.name);
    console.log('Tenant founded: ', existingTenant);
    if (existingTenant) {
      throw new ConflictException('Tenant name already exists');
    }

    const tenant = Tenant.create(dto);
    console.log('Tenant created:');
    return this.tenantRepository.save(tenant);
  }
}
