import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import { Response } from 'express';
import { DomainException } from '../../domain/exceptions/domain.exception';
import { BusinessRuleValidationException } from '../../domain/exceptions/business-rule-validation.exception';
import { ApiResponse } from '../../application/dtos/api-response.dto';
import { ILogger } from '../../domain/ports/logger.port';

@Catch()
export class BusinessRuleExceptionFilter implements ExceptionFilter {
  constructor(@Inject('ILogger') private readonly logger: ILogger) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Erreur interne du serveur';
    let errorCode = 'INTERNAL_SERVER_ERROR';
    let details: any = null;

    // Gestion des différents types d'exceptions
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      message = exception.message;
      errorCode = 'HTTP_EXCEPTION';
    } else if (exception instanceof BusinessRuleValidationException) {
      // Gestion spécifique pour les règles métier
      status = HttpStatus.BAD_REQUEST;
      message = exception.message;
      errorCode = exception.getErrorCode() || 'BUSINESS_RULE_VIOLATION';
      details = exception.getDetails();
    } else if (exception instanceof DomainException) {
      status = HttpStatus.BAD_REQUEST;
      message = exception.message;
      errorCode = 'DOMAIN_EXCEPTION';
    }

    // Log de l'erreur
    this.logger.error(
      'GlobalExceptionFilter',
      message,
      exception instanceof Error ? exception.stack : undefined,
    );

    // Réponse structurée
    const apiResponse = ApiResponse.error(message, {
      errorCode,
      details,
    });

    console.log(apiResponse);
    response.status(status).json(apiResponse);
  }
}
