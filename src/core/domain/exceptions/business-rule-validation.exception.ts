export class BusinessRuleValidationException extends Error {
  private readonly errorCode: string;
  private readonly details?: Record<string, any>;

  constructor(
    message: string,
    errorCode: string = 'BUSINESS_RULE_VIOLATION',
    details?: Record<string, any>,
  ) {
    super(message);
    this.name = 'BusinessRuleValidationException';
    this.errorCode = errorCode;
    this.details = details;

    // Maintains proper stack trace for where the error was thrown
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, BusinessRuleValidationException);
    }
  }

  getErrorCode(): string {
    return this.errorCode;
  }

  getDetails(): Record<string, any> | undefined {
    return this.details;
  }

  toJSON(): {
    message: string;
    errorCode: string;
    details?: Record<string, any>;
  } {
    return {
      message: this.message,
      errorCode: this.errorCode,
      details: this.details,
    };
  }

  /**
   * Creates a detailed business rule validation exception
   * @param message Primary error message
   * @param details Additional error details
   * @returns BusinessRuleValidationException
   */
  static create(
    message: string,
    details?: Record<string, any>,
  ): BusinessRuleValidationException {
    return new BusinessRuleValidationException(message, undefined, details);
  }

  /**
   * Creates a business rule validation exception with a specific error code
   * @param message Primary error message
   * @param errorCode Specific error code
   * @param details Additional error details
   * @returns BusinessRuleValidationException
   */
  static withCode(
    message: string,
    errorCode: string,
    details?: Record<string, any>,
  ): BusinessRuleValidationException {
    return new BusinessRuleValidationException(message, errorCode, details);
  }
}
