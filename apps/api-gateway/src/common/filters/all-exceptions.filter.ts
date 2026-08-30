import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const requestMethod = httpAdapter.getRequestMethod(request);
    const requestUrl = httpAdapter.getRequestUrl(request);

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | object = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : (exceptionResponse as any)?.message ?? 'Error';
    }
    else if (
      exception &&
      typeof exception === 'object' &&
      ('statusCode' in exception || 'status' in exception)
    ) {
      status =
        (exception as any).statusCode ||
        (exception as any).status ||
        HttpStatus.INTERNAL_SERVER_ERROR;
      message = (exception as any).message || 'Microservice error';
    }

    if (status >= 500) {
      this.logger.error(
        `${requestMethod} ${requestUrl} - ${status}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
      message = 'Internal server error';
    } else {
      this.logger.warn(`${requestMethod} ${requestUrl} - ${status}`);
    }

    const responseBody = {
      success: false,
      statusCode: status,
      message,
      path: requestUrl,
      timestamp: new Date().toISOString(),
      requestId: request['requestId'] || request.headers?.['x-request-id'],
    };

    httpAdapter.reply(response, responseBody, status);
  }
}