import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '../../../infrastructure/services/config.service';
import { ConfigService as NestConfigService } from '@nestjs/config';

describe('ConfigService', () => {
  let service: ConfigService;
  let nestConfigService: NestConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConfigService,
        {
          provide: NestConfigService,
          useValue: {
            get: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ConfigService>(ConfigService);
    nestConfigService = module.get<NestConfigService>(NestConfigService);
  });

  it('should get string value', () => {
    const mockValue = 'test-value';
    jest.spyOn(nestConfigService, 'get').mockReturnValue(mockValue);

    expect(service.get('TEST_KEY')).toBe(mockValue);
  });

  it('should throw error when config key not found', () => {
    jest.spyOn(nestConfigService, 'get').mockReturnValue(undefined);

    expect(() => service.get('MISSING_KEY')).toThrow(
      'Configuration key "MISSING_KEY" not found',
    );
  });
});
