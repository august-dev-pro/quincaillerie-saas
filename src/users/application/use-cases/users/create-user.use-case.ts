import { Injectable, ConflictException, Inject } from '@nestjs/common';
import { IUserRepository } from '../../../domain/ports/user.repository.port';
import { ITenantRepository } from '../../../domain/ports/tenant.repository.port';
import { CreateUserDto } from '../../dtos/create-user.dto';
import { User } from '../../../domain/entities/user.entity';
import { ILogger } from '../../../../core/domain/ports/logger.port';
import { Permission } from 'src/users/domain/enums/permission.enum';
import { EmailService } from 'src/shared/services/email.service';

@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('ITenantRepository')
    private readonly tenantRepository: ITenantRepository,
    @Inject('ILogger')
    private readonly logger: ILogger,

    private readonly emailService: EmailService,
  ) {}

  async execute(dto: CreateUserDto): Promise<User> {
    try {
      // Vérifier si l'email existe déjà
      const existingUser = await this.userRepository.findByEmail(dto.email);

      if (existingUser) {
        throw new ConflictException('Email already exists');
      }

      // Si un tenantId est fourni, vérifier qu'il existe et est actif
      if (dto.tenantId) {
        const tenant = await this.tenantRepository.findById(dto.tenantId);
        if (!tenant) {
          throw new ConflictException('Tenant not found');
        }
        if (!tenant.isActiveTenant()) {
          throw new ConflictException('Tenant is not active');
        }
      }
      var permission = [];
      if (dto.role === 'TENANT_OWNER') {
        permission = [
          Permission.MANAGE_USERS,
          Permission.VIEW_USERS,
          Permission.MANAGE_PRODUCTS,
          Permission.VIEW_PRODUCTS,
          Permission.MANAGE_SALES,
          Permission.VIEW_SALES,
          Permission.MANAGE_PURCHASES,
          Permission.VIEW_PURCHASES,
          Permission.VIEW_REPORTS,
          Permission.EXPORT_REPORTS,
        ];
      }
      if (dto.role === 'TENANT_ADMIN') {
        permission = [
          Permission.MANAGE_USERS,
          Permission.VIEW_USERS,
          Permission.MANAGE_PRODUCTS,
          Permission.VIEW_PRODUCTS,
          Permission.MANAGE_SALES,
          Permission.VIEW_SALES,
          Permission.MANAGE_PURCHASES,
          Permission.VIEW_PURCHASES,
          Permission.VIEW_REPORTS,
          Permission.EXPORT_REPORTS,
        ];
      }
      if (dto.role === 'TENANT_USER') {
        permission = [
          Permission.MANAGE_PRODUCTS,
          Permission.VIEW_PRODUCTS,
          Permission.MANAGE_SALES,
          Permission.VIEW_SALES,
          Permission.MANAGE_PURCHASES,
          Permission.VIEW_PURCHASES,
          Permission.VIEW_REPORTS,
          Permission.EXPORT_REPORTS,
        ];
      }
      if (dto.role === 'SUPER_ADMIN') {
        permission = Object.values(Permission);
      }
      dto.permissions = permission;
      // Créer le nouvel utilisateur

      const user = await User.create({
        email: dto.email,
        password: dto.password,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: dto.role,
        permissions: dto.permissions,
        tenantId: dto.tenantId,
      });

      // Sauvegarder et retourner l'utilisateur
      const savedUser = await this.userRepository.save(user);

      this.logger.log(
        'CreateUserUseCase',
        `User created successfully with email: ${dto.email}`,
      );

      // test email send
      const testMail = {
        to: dto.email,
        subject: 'Bienvenue sur notre plateforme',
        htmlContent: '<h1>Bienvenue !</h1><p>Merci de vous être inscrit.</p>',
      };
      // await this.emailService.sendEmail(testMail);
      return savedUser;
    } catch (error) {
      this.logger.error(
        'CreateUserUseCase',
        `Failed to create user with email: ${dto.email}`,
        error.stack,
      );
      throw error;
    }
  }
}
