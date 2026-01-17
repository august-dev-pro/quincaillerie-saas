import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';
import { IConfigService } from '../../domain/ports/config.port';

@Injectable()
export class ConfigService implements IConfigService {
  constructor(private nestConfigService: NestConfigService) {}

  get(key: string): string {
    const value = this.nestConfigService.get<string>(key);
    if (!value) {
      throw new Error(`Configuration key "${key}" not found`);
    }
    return value;
  }

  getNumber(key: string): number {
    const value = this.nestConfigService.get<number>(key);
    if (value === undefined) {
      throw new Error(`Configuration key "${key}" not found`);
    }
    return value;
  }

  getBoolean(key: string): boolean {
    const value = this.nestConfigService.get<boolean>(key);
    if (value === undefined) {
      throw new Error(`Configuration key "${key}" not found`);
    }
    return value;
  }
}
