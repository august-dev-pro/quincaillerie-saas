import { Inject, Injectable } from '@nestjs/common';

import { NotFoundException } from '@nestjs/common';
import { User } from 'src/users/domain/entities/user.entity';
import { ITenantRepository } from 'src/users/domain/ports/tenant.repository.port';
import { IUserRepository } from 'src/users/domain/ports/user.repository.port';

@Injectable()
export class GetTenantUsersUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('ITenantRepository')
    private readonly tenantRepository: ITenantRepository,
  ) {}

  async execute(tenantId: string): Promise<User[]> {
    const tenant = await this.tenantRepository.findById(tenantId);
    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    if (!tenant.isActiveTenant()) {
      throw new NotFoundException('Tenant is not active');
    }

    return this.userRepository.findByTenantId(tenantId);
  }
}
