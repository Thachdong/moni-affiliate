import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { PinoLoggerService } from '../../modules/logger/pino-logger.service';
import { SentryService } from '../../modules/sentry/sentry.service';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(
    private readonly logger?: PinoLoggerService,
    private readonly sentry?: SentryService,
  ) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    let message: any = 'Internal server error';
    if (isHttpException) {
      const resp = exception.getResponse();
      if (typeof resp === 'string') message = resp;
      else if (resp && typeof resp === 'object')
        message = (resp as any).message || resp;
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const meta = {
      method: request.method,
      url: request.url,
      status,
      body: request.body,
      params: request.params,
      query: request.query,
    };

    try {
      if (this.logger && typeof this.logger.error === 'function') {
        const trace = exception instanceof Error ? exception.stack : undefined;
        this.logger.error(String(message), trace, request.url);
      } else {
        // Fallback
        // eslint-disable-next-line no-console
        console.error('Unhandled exception', { message, meta, exception });
      }
    } catch (logErr) {
      // eslint-disable-next-line no-console
      console.error('Error while logging exception', logErr);
    }

    try {
      if (this.sentry && typeof this.sentry.captureException === 'function') {
        const err =
          exception instanceof Error ? exception : new Error(String(exception));
        this.sentry.captureException(err, { request: meta });
      }
    } catch (sentryErr) {
      // ignore sentry errors
    }

    const responseBody = {
      statusCode: status,
      message:
        typeof message === 'string'
          ? message
          : message || 'Internal server error',
      data: null as unknown,
    };

    response.status(status).json(responseBody);
  }
}
