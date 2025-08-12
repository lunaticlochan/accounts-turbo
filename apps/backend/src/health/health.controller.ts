import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Health Check')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Check API health status' })
  @ApiResponse({ status: 200, description: 'API is healthy' })
  @ApiResponse({ status: 503, description: 'API is unhealthy' })
  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0',
    };
  }

  @Get('ready')
  @ApiOperation({ summary: 'Check if API is ready to serve requests' })
  @ApiResponse({ status: 200, description: 'API is ready' })
  getReadiness() {
    return {
      status: 'ready',
      timestamp: new Date().toISOString(),
      database: 'connected', // You can add actual DB connection check here
    };
  }
}
