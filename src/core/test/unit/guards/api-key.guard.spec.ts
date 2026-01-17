import { ExecutionContext } from '@nestjs/common';
import { ApiKeyGuard } from 'src/core/infrastructure/guards/api-key.guard';

describe('ApiKeyGuard', () => {
  let guard: ApiKeyGuard;
  let configService: any;

  beforeEach(() => {
    configService = {
      get: jest.fn(),
    };
    guard = new ApiKeyGuard(configService);
  });

  it('should allow access with valid API key', async () => {
    const validApiKey = 'valid-key';
    configService.get.mockReturnValue(validApiKey);

    const context = {
      switchToHttp: () => ({
        getRequest: () => ({
          headers: { 'x-api-key': validApiKey },
        }),
      }),
    } as ExecutionContext;

    const result = await guard.canActivate(context);
    expect(result).toBe(true);
  });

  it('should deny access with invalid API key', async () => {
    const validApiKey = 'valid-key';
    configService.get.mockReturnValue(validApiKey);

    const context = {
      switchToHttp: () => ({
        getRequest: () => ({
          headers: { 'x-api-key': 'invalid-key' },
        }),
      }),
    } as ExecutionContext;

    const result = await guard.canActivate(context);
    expect(result).toBe(false);
  });
});
