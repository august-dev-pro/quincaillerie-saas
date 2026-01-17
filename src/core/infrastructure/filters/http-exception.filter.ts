import {
  Catch,
  ExceptionFilter,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response, Request } from 'express';
import {
  CustomBadRequestException,
  CustomErrorResponse,
} from 'src/core/domain/exceptions/custom-bad-request';

@Catch()
export class HttpExceptionFilterC implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: any = 'Erreur interne du serveur';
    let errorCode = 'INTERNAL_SERVER_ERROR';
    let details = null;
    let statutCode = null;
    // console.log('Exception instance: ', exception);
    /*

    console.log('Exception constructor name: ', exception.constructor.name); */

    if (exception instanceof HttpException) {
      const errorResponse = exception.getResponse() as CustomErrorResponse;

      // Gérer les CustomBadRequestException de manière spécifique
      if (exception instanceof CustomBadRequestException) {
        // console.log('CustomBadRequestException détectée');
        status = exception.getStatus();
        message = errorResponse.message;
        errorCode = errorResponse.errorCode;
        details = errorResponse.details;
      } else {
        // Si ce n'est pas une CustomBadRequestException
        message = errorResponse['message'] || message;
        errorCode = errorResponse['errorCode'] || errorCode;
        details = errorResponse['details'] || null;
      }
    } else {
      // status = exception.status;
      message = exception.message;
      details = exception.error?.details;
      statutCode = exception.statusCode;
      console.log('exeption error: ', exception);
    }

    response.status(status).json({
      success: false,
      statutCode: statutCode,
      error: { message, errorCode, details },
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
