import { 
  ArgumentsHost, 
  Catch, 
  ExceptionFilter, 
  HttpException, 
  HttpStatus, 
  Logger 
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    // const request = ctx.getRequest();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const resObj = exception.getResponse();
      message = typeof resObj === 'object' && 'message' in resObj 
        ? (resObj as any).message 
        : exception.message;
    } 
    else if (exception && typeof exception === 'object' && 'statusCode' in exception) {
      statusCode = (exception as any).statusCode || HttpStatus.INTERNAL_SERVER_ERROR;
      message = (exception as any).message || 'Microservice error';
    } 
    else if (exception instanceof Error) {
      message = exception.message;
    }

    if (statusCode >= 500) {
      this.logger.error(`Http Status: ${statusCode} - Message: ${message}`, (exception as any)?.stack);
    } else {
      this.logger.warn(`Http Status: ${statusCode} - Message: ${message}`);
    }

    const responseBody = {
      statusCode,
      message,
      timestamp: new Date().toISOString(),
      // path: httpAdapter.getRequestUrl(request),
    };

    httpAdapter.reply(response, responseBody, statusCode);
  }
}
