import { ResponseInterceptor } from '../../../infrastructure/interceptors/response.interceptor';
import { of } from 'rxjs';

describe('ResponseInterceptor', () => {
  let interceptor: ResponseInterceptor<any>;

  beforeEach(() => {
    interceptor = new ResponseInterceptor();
  });

  it('should transform response to ApiResponse format', (done) => {
    const testData = { test: 'data' };
    const context: any = {
      switchToHttp: () => ({
        getRequest: () => ({}),
      }),
    };

    const next = {
      handle: () => of(testData),
    };

    interceptor.intercept(context, next).subscribe((response) => {
      expect(response.success).toBe(true);
      expect(response.data).toBe(testData);
      expect(response.timestamp).toBeDefined();
      done();
    });
  });
});
