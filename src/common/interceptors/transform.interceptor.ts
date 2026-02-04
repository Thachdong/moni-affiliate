import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse();

    return next.handle().pipe(
      map((body) => {
        // If controller already returns the desired shape, pass through
        if (
          body &&
          typeof body === 'object' &&
          'statusCode' in body &&
          'message' in body &&
          'data' in body
        ) {
          return body;
        }

        const statusCode = response?.statusCode ?? 200;

        // If body is an object with message/data, use them
        let message: any = 'Success';
        let data: unknown = body;

        if (body && typeof body === 'object') {
          if ('message' in body) message = (body as any).message;
          if ('data' in body) data = (body as any).data;
        }

        return {
          statusCode,
          message,
          data,
        };
      }),
    );
  }
}
