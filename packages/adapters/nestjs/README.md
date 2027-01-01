# @dboot/nestjs

NestJS integration for [DBoot](https://github.com/mehrshd/dboot).

This adapter connects DBoot Core to NestJS module lifecycle and dependency injection. It is database-agnostic and works with compatible DBoot drivers.

## Requirements

- Node.js >= 22
- NestJS 10, 11, or 12
- `@dboot/core`
- At least one DBoot database driver

## Installation

    npm install @dboot/core @dboot/nestjs @dboot/postgresql

The adapter declares `@nestjs/common` as a peer dependency. Install NestJS in your application as usual.

## Quick Start

    import { Module } from "@nestjs/common";
    import { DBootModule } from "@dboot/nestjs";
    import { createPostgreSQLDriver } from "@dboot/postgresql";

    @Module({
      imports: [
        DBootModule.forRoot({
          drivers: [createPostgreSQLDriver()],
          connections: {
            primary: {
              engine: "postgresql",
              config: {
                connectionString: process.env.DATABASE_URL!
              }
            }
          }
        })
      ]
    })
    export class AppModule {}

The adapter initializes DBoot and connects configured connections during NestJS module initialization.

## Asynchronous Configuration

Use `forRootAsync()` when configuration depends on injected providers such as `ConfigService`.

Install `@nestjs/config` if you use this example:

    npm install @nestjs/config

    import { Module } from "@nestjs/common";
    import { ConfigModule, ConfigService } from "@nestjs/config";
    import { DBootModule } from "@dboot/nestjs";
    import { createPostgreSQLDriver } from "@dboot/postgresql";

    @Module({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        DBootModule.forRootAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: (config: ConfigService) => ({
            drivers: [createPostgreSQLDriver()],
            connections: {
              primary: {
                engine: "postgresql",
                config: {
                  connectionString: config.getOrThrow<string>("DATABASE_URL")
                }
              }
            }
          })
        })
      ]
    })
    export class AppModule {}

`forRootAsync()` supports `imports`, `inject`, `useFactory`, and the module global option.

## Injecting DBoot

Use `InjectDBoot()` to inject the DBoot instance into a provider:

    import { Injectable } from "@nestjs/common";
    import { InjectDBoot } from "@dboot/nestjs";
    import type { DBoot } from "@dboot/nestjs";

    @Injectable()
    export class UsersService {
      constructor(
        @InjectDBoot()
        private readonly db: DBoot
      ) {}

      async checkDatabase() {
        const pool = this.db.getNativeConnection("primary");
        return pool.query("SELECT 1");
      }
    }

The connection name must match a registered connection. The native client retains its driver-specific API.

You can also inject the exported `DBOOT_INSTANCE` token directly.

## Lifecycle Management

The adapter:

1. Creates the DBoot instance through NestJS dependency injection.
2. Calls `initialize()` during module initialization.
3. Connects configured connections.
4. Calls `shutdown()` during module destruction.

If initialization or a connection attempt fails, the adapter attempts to release resources already opened before rethrowing the original error.

You do not need to manually initialize or shut down the same instance when using this adapter.

## Multiple Databases

Register multiple compatible drivers and named connections in one configuration:

    import { DBootModule } from "@dboot/nestjs";
    import { createPostgreSQLDriver } from "@dboot/postgresql";
    import { createMongoDBDriver } from "@dboot/mongodb";

    DBootModule.forRoot({
      drivers: [createPostgreSQLDriver(), createMongoDBDriver()],
      connections: {
        primary: {
          engine: "postgresql",
          config: { connectionString: process.env.POSTGRES_URL! }
        },
        documents: {
          engine: "mongodb",
          config: { uri: process.env.MONGODB_URI! }
        }
      }
    });

## API

| Export | Description |
| --- | --- |
| `DBootModule` | NestJS dynamic module |
| `DBootModule.forRoot(options)` | Register synchronous options |
| `DBootModule.forRootAsync(options)` | Register asynchronously resolved options |
| `InjectDBoot()` | Injection decorator |
| `DBOOT_INSTANCE` | DBoot injection token |
| `DBootNestOptions` | Module options type |
| `DBootNestAsyncOptions` | Async module options type |
| `DBoot` | Core instance type |

## Important Notes

- The adapter does not provide an ORM or query builder.
- Database operations use each driver native client.
- Configured connections are opened during module initialization.
- `@nestjs/config` is only needed if your application uses it.

## Related Packages

- [DBoot Core](https://www.npmjs.com/package/@dboot/core)
- [PostgreSQL](https://www.npmjs.com/package/@dboot/postgresql)
- [MySQL](https://www.npmjs.com/package/@dboot/mysql)
- [MongoDB](https://www.npmjs.com/package/@dboot/mongodb)
- [Repository](https://github.com/mehrshd/dboot)

## License

Apache-2.0
