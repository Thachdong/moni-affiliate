# Pino Logger Implementation

## Overview

This project uses **Pino** - a high-performance JSON logger with separate configurations for development and production environments.

## Features

✅ **Development Mode**

- Color-coded output with `pino-pretty` for human readability
- Formatted timestamps and structured logging
- Useful for local debugging

✅ **Production Mode**

- Structured JSON logs for efficient parsing and monitoring
- Minimal overhead for high-performance scenarios
- Environment and service metadata included

✅ **Log Levels**

- `debug` - Debug information
- `info` - General information
- `warn` - Warning messages
- `error` - Error messages with stack traces

## Usage

### Basic Logging in Services

```typescript
import { Injectable } from '@nestjs/common';
import { PinoLoggerService } from './modules/logger/pino-logger.service';

@Injectable()
export class MyService {
  constructor(private logger: PinoLoggerService) {}

  async doSomething() {
    this.logger.log('Operation started', 'MyService');

    try {
      // Do work
      this.logger.log('Operation completed', 'MyService');
    } catch (error) {
      this.logger.error('Operation failed', error.stack, 'MyService');
    }
  }
}
```

### Logging Methods

- `log(message, context?)` - Info level
- `error(message, trace?, context?)` - Error level
- `warn(message, context?)` - Warning level
- `debug(message, context?)` - Debug level
- `verbose(message, context?)` - Trace level

## Configuration

Logger configuration is managed via environment variables:

```env
LOG_LEVEL=debug  # Set to: debug, info, warn, or error
```

The logger is configured in:

- [src/config/logger/logger.config.ts](../src/config/logger/logger.config.ts) - Config management
- [src/modules/logger/pino-logger.service.ts](../src/modules/logger/pino-logger.service.ts) - Logger service

## Environment-Specific Behavior

### Development (NODE_ENV=development)

Logs are output with:

- Colors for easy visual distinction
- Pretty-printed format
- Readable timestamps
- No JSON encoding

**Example output:**

```
[14:23:45] INFO [MyService] Operation completed
```

### Production (NODE_ENV=production)

Logs are output as:

- Structured JSON for log aggregation
- ISO timestamps
- Service and environment metadata
- Optimized for machine parsing

**Example output:**

```json
{
  "level": "INFO",
  "time": "2024-02-03T14:23:45.123Z",
  "context": "MyService",
  "msg": "Operation completed",
  "environment": "production",
  "service": "moni-affiliate"
}
```

## Integration

The logger is:

1. ✅ Registered as a global logger in [main.ts](../src/main.ts)
2. ✅ Provided by the [LoggerModule](../src/modules/logger/logger.module.ts)
3. ✅ Injected into any NestJS service that needs it
4. ✅ Used by NestJS internally for framework-level logs

## Dependencies

- **pino** (^8.x) - High-performance JSON logger
- **pino-pretty** (^10.x) - Development-friendly output formatter
- **nestjs-pino** (integration support - optional for advanced features)

## Performance

Pino is one of the fastest JSON loggers available in Node.js:

- Asynchronous logging to reduce blocking
- Low memory footprint
- Suitable for high-throughput applications

## Future Enhancements

- Log aggregation to ELK/Datadog/CloudWatch
- Request ID correlation
- Performance monitoring integration
- Log sampling for high-volume scenarios
