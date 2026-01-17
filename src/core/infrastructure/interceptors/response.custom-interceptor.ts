import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { handleHttpError } from '../utils/error-handler.util';
import { ApiResponseC } from 'src/core/application/dtos/api-custom-response.dto';

@Injectable()
export class ResponseInterceptorC<T> implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponseC<T>> {
    const request = context.switchToHttp().getRequest();

    return next.handle().pipe(
      map((data) =>
        ApiResponseC.success(
          data,
          'Request successfully processed',
          request.method,
          request.url,
        ),
      ),
      catchError((error) => throwError(() => handleHttpError(error))),
    );
  }
}
