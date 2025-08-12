import { Injectable } from '@nestjs/common';
import { ApiResponse } from './common/interfaces/api-response.interface';

@Injectable()
export class AppService {
  getHello(): ApiResponse<string> {
    return {
      success: true,
      message: 'API is running successfully',
      data: 'Hello World!',
    };
  }
}
