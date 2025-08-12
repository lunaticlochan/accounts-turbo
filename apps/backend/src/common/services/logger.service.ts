import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class AppLoggerService {
  private readonly logger = new Logger('ApplicationLogger');

  log(message: string, context?: string) {
    this.logger.log(message, context);
  }

  error(message: string, trace?: string, context?: string) {
    this.logger.error(message, trace, context);
  }

  warn(message: string, context?: string) {
    this.logger.warn(message, context);
  }

  debug(message: string, context?: string) {
    this.logger.debug(message, context);
  }

  verbose(message: string, context?: string) {
    this.logger.verbose(message, context);
  }

  logApiRequest(method: string, url: string, statusCode: number, responseTime: number, userAgent?: string) {
    const logMessage = `${method} ${url} - ${statusCode} - ${responseTime}ms`;
    if (userAgent) {
      this.log(`${logMessage} - ${userAgent}`, 'HTTP');
    } else {
      this.log(logMessage, 'HTTP');
    }
  }

  logSecurityEvent(event: string, details: any, context?: string) {
    this.warn(`Security Event: ${event} - ${JSON.stringify(details)}`, context || 'SECURITY');
  }

  logDatabaseOperation(operation: string, table: string, duration?: number) {
    const message = duration 
      ? `DB ${operation} on ${table} - ${duration}ms`
      : `DB ${operation} on ${table}`;
    this.debug(message, 'DATABASE');
  }
}
