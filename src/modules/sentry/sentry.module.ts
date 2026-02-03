import { Global, Module } from '@nestjs/common';
import { SentryService } from './sentry.service';
import { SentryInterceptor } from './sentry.interceptor';

@Global()
@Module({
  providers: [SentryService, SentryInterceptor],
  exports: [SentryService, SentryInterceptor],
})
export class SentryModule {}
