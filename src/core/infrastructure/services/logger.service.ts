import { Injectable } from '@nestjs/common';
import { ILogger } from '../../domain/ports/logger.port';

@Injectable()
export class LoggerService implements ILogger {
  debug(context: string, message: string): void {
    console.debug(`[DEBUG] ${context}: ${message}`);
  }

  log(context: string, message: string): void {
    console.log(`[INFO] ${context}: ${message}`);
  }

  error(context: string, message: string, trace?: string): void {
    console.error(`[ERROR] ${context}: ${message}`);
    if (trace) {
      console.error(trace);
    }
  }

  warn(context: string, message: string): void {
    console.warn(`[WARN] ${context}: ${message}`);
  }

  verbose(context: string, message: string): void {
    console.log(`[VERBOSE] ${context}: ${message}`);
  }
}
