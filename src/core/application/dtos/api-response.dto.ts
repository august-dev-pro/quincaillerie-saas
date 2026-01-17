export class ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    errorCode?: string;
    details?: any;
  };

  private constructor(
    success: boolean,
    data?: T,
    error?: {
      message: string;
      errorCode?: string;
      details?: any;
    },
  ) {
    this.success = success;
    if (success) {
      this.data = data;
    } else {
      this.error = error;
    }
  }

  static success<T>(data: T): ApiResponse<T> {
    return new ApiResponse(true, data);
  }

  static error(
    message: string,
    options: {
      errorCode?: string;
      details?: any;
    } = {},
  ): ApiResponse {
    return new ApiResponse(false, undefined, {
      message,
      errorCode: options.errorCode,
      details: options.details,
    });
  }
}
