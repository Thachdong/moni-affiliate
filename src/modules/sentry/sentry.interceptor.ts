import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpException,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { SentryService } from './sentry.service';
import * as Sentry from '@sentry/node';

@Injectable()
export class SentryInterceptor implements NestInterceptor {
  constructor(private sentryService: SentryService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, body, query, params } = request;

    // Add request breadcrumb
    this.sentryService.addBreadcrumb(`${method} ${url}`, 'http.request', {
      query,
      params,
      bodyKeys: body ? Object.keys(body) : [],
    });

    return next.handle().pipe(
      catchError((error) => {
        // Capture HTTP exceptions
        const isHttpException = error instanceof HttpException;
        const status = isHttpException ? error.getStatus() : 500;

        // Only capture 5xx errors and specific cases
        if (status >= 500 || this.shouldCaptureError(error)) {
          const captureContext: Sentry.CaptureContext = {
            tags: {
              method,
              url,
              status: status.toString(),
            },
            extra: {
              query,
              params,
            },
          };

          Sentry.captureException(error, captureContext);
        }

        return throwError(() => error);
      }),
    );
  }

  private shouldCaptureError(error: any): boolean {
    // Capture specific types of errors
    const capturePatterns = [
      'database',
      'validation',
      'unauthorized',
      'forbidden',
    ];

    const errorMessage = error.message?.toLowerCase() || '';
    return capturePatterns.some((pattern) => errorMessage.includes(pattern));
  }
}
