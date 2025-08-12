import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiKeyGuard } from '../guards/api-key.guard';
import { ApiBearerAuth, ApiHeader } from '@nestjs/swagger';

/**
 * Decorator to protect endpoints with API key authentication
 * Can be applied to controllers or individual endpoints
 */
export function ApiKeyAuth() {
  return applyDecorators(
    UseGuards(ApiKeyGuard),
    ApiHeader({
      name: 'x-api-key',
      description: 'API Key for authentication',
      required: true,
      example: 'your-secure-api-key-here',
    }),
  );
}
