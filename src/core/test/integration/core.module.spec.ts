import { Test, TestingModule } from '@nestjs/testing';
import { CoreModule } from '../../core.module';
import { ILogger } from '../../domain/ports/logger.port';
import { IConfigService } from '../../domain/ports/config.port';

describe('CoreModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [CoreModule],
    }).compile();
  });

  it('should be defined', () => {
    expect(module).toBeDefined();
  });

  it('should provide ILogger', () => {
    const logger = module.get<ILogger>('ILogger');
    expect(logger).toBeDefined();
  });

  it('should provide IConfigService', () => {
    const configService = module.get<IConfigService>('IConfigService');
    expect(configService).toBeDefined();
  });
});
