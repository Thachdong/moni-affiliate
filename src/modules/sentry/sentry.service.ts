import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Sentry from '@sentry/node';

@Injectable()
export class SentryService {
  constructor(private configService: ConfigService) {
    this.initializeSentry();
  }

  private initializeSentry() {
    const sentryConfig = this.configService.get('sentry');
    const isEnabled = sentryConfig?.SENTRY_ENABLED;

    if (!isEnabled) {
      console.log('Sentry is disabled');
      return;
    }

    Sentry.init({
      dsn: sentryConfig?.SENTRY_DSN,
      environment: sentryConfig?.SENTRY_ENVIRONMENT,
      release: sentryConfig?.SENTRY_RELEASE,
      tracesSampleRate: this.getTraceSampleRate(
        sentryConfig?.SENTRY_ENVIRONMENT,
      ),
      attachStacktrace: true,
      debug: false,
    });

    console.log(
      `Sentry initialized for environment: ${sentryConfig?.SENTRY_ENVIRONMENT}`,
    );
  }

  private getTraceSampleRate(environment: string): number {
    // Sample rates based on environment
    if (environment === 'production') {
      return 0.1; // 10% in production to reduce quota usage
    }
    if (environment === 'staging') {
      return 0.5; // 50% in staging
    }
    return 1.0; // 100% in development
  }

  /**
   * Capture an exception
   */
  captureException(error: Error, context?: Record<string, any>) {
    if (!this.isEnabled()) {
      return;
    }
    Sentry.captureException(error, { extra: context });
  }

  /**
   * Capture a message
   */
  captureMessage(message: string, level: Sentry.SeverityLevel = 'info') {
    if (!this.isEnabled()) {
      return;
    }
    Sentry.captureMessage(message, level);
  }

  /**
   * Add breadcrumb for tracking user actions
   */
  addBreadcrumb(message: string, category: string, data?: Record<string, any>) {
    if (!this.isEnabled()) {
      return;
    }
    Sentry.addBreadcrumb({
      message,
      category,
      data,
      timestamp: Date.now() / 1000,
    });
  }

  /**
   * Set user context
   */
  setUser(userId: string, email?: string, username?: string) {
    if (!this.isEnabled()) {
      return;
    }
    Sentry.setUser({
      id: userId,
      email,
      username,
    });
  }

  /**
   * Clear user context
   */
  clearUser() {
    if (!this.isEnabled()) {
      return;
    }
    Sentry.setUser(null);
  }

  /**
   * Check if Sentry is enabled
   */
  private isEnabled(): boolean {
    return this.configService.get('sentry.SENTRY_ENABLED', false);
  }

  /**
   * Get Sentry client
   */
  getSentryClient(): typeof Sentry {
    return Sentry;
  }
}
