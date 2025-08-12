import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  private readonly validApiKey = process.env.API_KEY;

  constructor() {
    if (!this.validApiKey) {
      console.error('❌ API_KEY environment variable is not set!');
    }
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    
    // Allow only Swagger UI files and documentation, not API endpoints
    if (request.url.startsWith('/api-json') ||
        request.url.includes('swagger-ui') ||
        request.url === '/' ||
        request.url.startsWith('/favicon.ico')) {
      return true;
    }
    
    // Check if API key is configured
    if (!this.validApiKey) {
      throw new UnauthorizedException('Server configuration error: API key not configured.');
    }
    
    // All API endpoints require authentication
    const apiKey = request.headers['x-api-key'] || request.headers['api-key'];
    const queryApiKey = request.query.apiKey;
    const providedKey = apiKey || queryApiKey;
    
    if (!providedKey) {
      throw new UnauthorizedException('API key is required. Please provide it in the "x-api-key" header or "apiKey" query parameter.');
    }
    
    if (providedKey !== this.validApiKey) {
      throw new UnauthorizedException('Invalid API key provided.');
    }
    
    return true;
  }
}
