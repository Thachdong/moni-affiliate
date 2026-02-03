# Sentry Error Tracking Integration

## Overview

This project uses **Sentry** for real-time error tracking, performance monitoring, and issue management. Sentry is automatically disabled in development and only active in production when a DSN is configured.

## Features

✅ **Error Tracking**

- Automatic capture of unhandled exceptions
- HTTP error tracking with request context
- Stack traces and breadcrumbs

✅ **Performance Monitoring**

- Transaction tracking
- Sample rates optimized by environment
- Request/response timing

✅ **Development vs Production**

- Disabled in development (unless explicitly configured)
- Automatic in production with proper DSN
- Environment-specific sample rates

✅ **Request Context**

- Request method, URL, and parameters
- User information tracking
- Custom breadcrumbs for debugging

## Installation & Setup

### 1. Get a Sentry Account

1. Go to [sentry.io](https://sentry.io)
2. Create an account and new project
3. Select **Node.js** as platform
4. Copy your **DSN** (Data Source Name)

### 2. Environment Configuration

Add to `.env.production`:

```env
# Sentry Configuration
SENTRY_DSN=https://key@sentry.io/project-id
SENTRY_ENVIRONMENT=production
SENTRY_RELEASE=1.0.0
```

For development (optional, typically leave empty):

```env
# .env.development
SENTRY_DSN=
SENTRY_ENVIRONMENT=development
```

## Usage

### Basic Integration

Sentry is automatically initialized via [SentryModule](../src/modules/sentry/sentry.module.ts) and integrated into [main.ts](../src/main.ts). No additional setup needed - errors are tracked automatically.

### Capturing Exceptions Manually

```typescript
import { SentryService } from './modules/sentry/sentry.service';

@Injectable()
export class MyService {
  constructor(private sentry: SentryService) {}

  async criticalOperation() {
    try {
      // Do work
    } catch (error) {
      this.sentry.captureException(error, { operation: 'criticalOperation' });
      throw error;
    }
  }
}
```

### Capturing Messages

```typescript
// Log a message to Sentry
this.sentry.captureMessage('User signed up', 'info');
this.sentry.captureMessage('High memory usage detected', 'warning');
```

### Adding Breadcrumbs

Track user actions for better debugging:

```typescript
this.sentry.addBreadcrumb('User logged in', 'auth', { userId: user.id });
this.sentry.addBreadcrumb('Payment processed', 'payment', { amount: 100 });
```

### Setting User Context

Associate errors with users:

```typescript
this.sentry.setUser(user.id, user.email, user.username);

// Clear user context when logging out
this.sentry.clearUser();
```

## Configuration Details

### [Sentry Config](../src/config/sentry/sentry.config.ts)

Environment variables:

- `SENTRY_DSN` - Your Sentry project DSN (empty = disabled)
- `SENTRY_ENVIRONMENT` - Environment name (production, staging, development)
- `SENTRY_RELEASE` - Release/version identifier
- Auto-enabled in production only if DSN is set

### [Sentry Service](../src/modules/sentry/sentry.service.ts)

Core service providing:

- `captureException(error, context?)` - Track exceptions
- `captureMessage(message, level?)` - Log messages
- `addBreadcrumb(msg, category, data?)` - Track user actions
- `setUser(id, email?, username?)` - Associate user with session
- `clearUser()` - Remove user context

### [Sentry Interceptor](../src/modules/sentry/sentry.interceptor.ts)

Global HTTP interceptor that:

- Adds request/response breadcrumbs
- Captures 5xx server errors
- Captures specific error types (database, validation, auth)
- Tags errors with HTTP method and status

## Sample Rates by Environment

| Environment | Sample Rate | Purpose                                  |
| ----------- | ----------- | ---------------------------------------- |
| Production  | 10%         | Reduce quota usage while tracking errors |
| Staging     | 50%         | Better visibility without quota burden   |
| Development | 100%        | Full visibility in local testing         |

## What Gets Tracked

### Automatic

- ✅ Unhandled exceptions
- ✅ HTTP 5xx errors
- ✅ Validation errors
- ✅ Database errors
- ✅ Authentication errors
- ✅ Request context (method, URL, query, params)

### Manual

- ✅ Custom exceptions via `captureException()`
- ✅ Important messages via `captureMessage()`
- ✅ User actions via `addBreadcrumb()`
- ✅ User identity via `setUser()`

## Example: User Signup with Error Tracking

```typescript
@Injectable()
export class AuthService {
  constructor(private sentry: SentryService) {}

  async signup(email: string, password: string) {
    try {
      // Set user context for tracking
      this.sentry.addBreadcrumb('User signup started', 'auth', { email });

      // Validate email
      if (!this.isValidEmail(email)) {
        this.sentry.captureMessage('Invalid email provided', 'warning');
        throw new BadRequestException('Invalid email');
      }

      // Create user
      const user = await this.createUser(email, password);

      this.sentry.addBreadcrumb('User created successfully', 'auth', {
        userId: user.id,
      });
      this.sentry.setUser(user.id, email);

      return user;
    } catch (error) {
      // Errors are automatically captured by interceptor
      // But we can add context
      this.sentry.captureException(error, {
        email,
        operation: 'signup',
      });
      throw error;
    }
  }
}
```

## Disabling Sentry

Sentry is disabled by default in development. To disable in production:

```env
# Leave SENTRY_DSN empty or unset
SENTRY_DSN=
```

Or check the code - Sentry only initializes if `SENTRY_ENABLED` is `true`, which is only set in production with a valid DSN.

## Troubleshooting

### Sentry not capturing errors

1. Verify DSN is set: `echo $SENTRY_DSN`
2. Check if running in production: `echo $NODE_ENV` (must be `production`)
3. Verify error is of type that gets captured (see "What Gets Tracked")
4. Check Sentry project dashboard for permission issues

### Too many errors captured

- Adjust `tracesSampleRate` in [sentry.service.ts](../src/modules/sentry/sentry.service.ts)
- Filter which errors are captured in [sentry.interceptor.ts](../src/modules/sentry/sentry.interceptor.ts)

### Performance impact

- Sample rates limit number of transactions sent
- Breadcrumbs are kept in memory (typically not a concern)
- Use conditional logic to avoid tracking in loops

## Dependencies

- **@sentry/node** - Core Sentry SDK
- **@sentry/tracing** - Performance monitoring

## Best Practices

1. **Set user context early** - Call `setUser()` after authentication
2. **Add breadcrumbs for workflows** - Help trace user path to error
3. **Capture context with exceptions** - Include relevant data for debugging
4. **Use appropriate severity levels** - Info, warning, or error
5. **Monitor Sentry quota** - Adjust sample rates as needed
6. **Review issues regularly** - Act on trends and patterns

## Next Steps

- Configure Sentry alerts for critical errors
- Set up issue ownership and assignment rules
- Integrate with Slack/Teams for notifications
- Use Release tracking for tracking deploys
- Set up performance monitoring dashboards
