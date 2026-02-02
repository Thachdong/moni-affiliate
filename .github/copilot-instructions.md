# Copilot Instructions for moni-affiliate

## Project Overview

**moni-affiliate** is a NestJS backend application for an affiliate management system. It uses TypeScript, PostgreSQL (via TypeORM), and follows the NestJS modular architecture pattern.

## Architecture & Key Patterns

### Module Structure

The app uses **modular architecture** with feature-based organization:

- **`src/modules/`** - Feature modules (database, auth) following NestJS Module pattern
- **`src/common/`** - Reusable cross-cutting concerns (decorators, filters, guards, interceptors, pipes)
- **`src/config/`** - Configuration management using `@nestjs/config` with validation

### Configuration Management

Configuration follows a **validated config pattern** (see [database.config.ts](src/config/database/database.config.ts)):

1. Define a DTO class with `class-validator` decorators
2. Use `registerAs()` to create a config namespace
3. Validate using `validateConfig()` utility (plain-to-class + class-validator)
4. Load via `envFilePath` based on `NODE_ENV` (.env.development, .env.production, etc.)

**Example pattern** - all new configs should follow this:

```typescript
// 1. Create DTO with validation decorators
export class MyConfigDto {
  @IsString()
  value: string;
}

// 2. Register in config namespace
export const registerMyConfig = registerAs(EAppConfig.MY_CONFIG, async () => {
  const config = { value: process.env.MY_VALUE };
  await validateConfig(MyConfigDto, config);
  return config;
});

// 3. Add to APP_CONFIG in src/config/index.ts
```

### Global Middleware & Pipes

- **ValidationPipe** - Whitelist properties, forbid extras, auto-transform (see [main.ts](src/main.ts))
- **CORS** - Environment-aware (wildcard in dev, FRONTEND_URL in production)
- **Global Prefix** - All routes prefixed with `/api`

## Development Workflows

### Build & Run

```bash
npm run build              # Compile to dist/
npm run start              # Production mode (runs dist/main.js)
npm run start:dev          # Watch mode
npm run start:debug        # Debug with Node debugger + watch
```

### Testing

```bash
npm run test               # Unit tests (Jest)
npm run test:watch        # Watch mode
npm run test:e2e          # E2E tests (config: test/jest-e2e.json)
npm run test:cov          # Coverage report
npm run test:debug        # Debug tests with Node inspector
```

### Code Quality

```bash
npm run lint              # ESLint with auto-fix
npm run format            # Prettier formatting
```

## Code Standards & Conventions

### TypeScript & ESLint Config

- **Target:** ES2023
- **Decorator Support:** Enabled for NestJS
- **Strict Null Checks:** Enabled
- **NoImplicitAny:** Disabled for flexibility
- **ESLint Rules:**
  - `@typescript-eslint/no-explicit-any` - OFF (pragmatic)
  - `@typescript-eslint/no-floating-promises` - WARN
  - `prettier/prettier` - ERROR with auto line-ending handling

### Code Style

- **Formatter:** Prettier with single quotes and trailing commas
- **Module System:** ESM with `nodenext` resolution
- **Decorators:** Use NestJS decorators for modules, controllers, services (standard practice)

## New Feature Checklist

When adding new features, follow this structure:

1. **Create Feature Module** in `src/modules/[feature]/[feature].module.ts`
   - Import/provide services and controllers
   - Register database entities if needed

2. **Add Configuration** (if needed) in `src/config/`
   - Create DTO, register with APP_CONFIG, add to EAppConfig enum

3. **Use Common Utilities** in `src/common/`
   - Leverage existing decorators, guards, filters, pipes
   - Add new ones here if cross-cutting

4. **Test Coverage**
   - Unit tests with Jest alongside feature code
   - E2E tests in `test/` directory

5. **Validation**
   - Use `class-validator` + `class-transformer` for DTOs
   - Follow the config validation pattern for non-HTTP configs

## Environment & Database

- **Database:** PostgreSQL via TypeORM
- **Config Keys:** `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`
- **Env Files:** `.env.[NODE_ENV]` (e.g., `.env.development`, `.env.production`)
- **Port:** Default 3000 (configurable via PORT env var)

## Common Gotchas

- Always use `EAppConfig` enum keys when registering new configs
- Config validation runs **asynchronously** - ensure await in `registerAs()`
- Module circular dependencies are possible - keep modules focused
- ValidationPipe forbids non-whitelisted properties by default
