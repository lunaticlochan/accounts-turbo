import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { AppLoggerService } from '../services/logger.service';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  private readonly validApiKey = process.env.API_KEY;

  constructor(private readonly logger?: AppLoggerService) {
    if (!this.validApiKey) {
      console.error('❌ API_KEY environment variable is not set!');
    }
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const clientIp = this.getClientIp(request);
    
    // Allow only Swagger UI files and documentation, not API endpoints
    if (request.url.startsWith('/api-json') ||
        request.url.includes('swagger-ui') ||
        request.url === '/' ||
        request.url.startsWith('/favicon.ico')) {
      return true;
    }
    
    // Check if API key is configured
    if (!this.validApiKey) {
      this.logSecurityEvent('API_KEY_NOT_CONFIGURED', { ip: clientIp, url: request.url });
      throw new UnauthorizedException('Server configuration error: API key not configured.');
    }
    
    // All API endpoints require authentication
    const apiKey = request.headers['x-api-key'] || request.headers['api-key'];
    const queryApiKey = request.query.apiKey;
    const providedKey = apiKey || queryApiKey;
    
    if (!providedKey) {
      this.logSecurityEvent('API_KEY_MISSING', { 
        ip: clientIp, 
        url: request.url,
        userAgent: request.get('User-Agent')
      });
      throw new UnauthorizedException('API key is required. Please provide it in the "x-api-key" header or "apiKey" query parameter.');
    }
    
    if (providedKey !== this.validApiKey) {
      this.logSecurityEvent('API_KEY_INVALID', { 
        ip: clientIp, 
        url: request.url,
        providedKey: typeof providedKey === 'string' ? providedKey.substring(0, 8) + '...' : 'invalid-type',
        userAgent: request.get('User-Agent')
      });
      throw new UnauthorizedException('Invalid API key provided.');
    }
    
    return true;
  }

  private getClientIp(request: Request): string {
    return (
      request.headers['x-forwarded-for'] as string ||
      request.headers['x-real-ip'] as string ||
      request.connection.remoteAddress ||
      request.socket.remoteAddress ||
      'unknown'
    ).split(',')[0].trim();
  }

  private logSecurityEvent(event: string, details: any) {
    if (this.logger) {
      this.logger.logSecurityEvent(event, details);
    } else {
      console.warn(`Security Event: ${event}`, details);
    }
  }
}
