# DBoot

**Database Bootstrap & Management Infrastructure**

DBoot is a TypeScript-first database connection infrastructure for Node.js. It provides driver registration, named connections, configuration validation, lifecycle management, structured errors, and logging while preserving native database clients.

DBoot is not an ORM, query builder, migration tool, or repository layer.

## Packages

| Package | Description |
| --- | --- |
| `@dboot/core` | Runtime, connection registry, lifecycle, and driver contracts |
| `@dboot/postgresql` | PostgreSQL driver powered by `pg` |
| `@dboot/mysql` | MySQL driver powered by `mysql2/promise` |
| `@dboot/mongodb` | MongoDB driver powered by the official Node.js driver |
| `@dboot/nestjs` | NestJS module, dependency injection, and lifecycle integration |
| `@dboot/express` | Express middleware and lifecycle integration |

Framework adapters are optional and database-agnostic.

## Requirements

- Node.js >= 22
- TypeScript recommended
- A compatible database server

## Installation

Install Core and the database driver you need:

    npm install @dboot/core @dboot/postgresql

For MySQL:

    npm install @dboot/core @dboot/mysql

For MongoDB:

    npm install @dboot/core @dboot/mongodb

For NestJS:

    npm install @dboot/core @dboot/nestjs @dboot/postgresql

For Express:

    npm install @dboot/core @dboot/express express @dboot/postgresql

## Quick Start

    import { createDBoot } from "@dboot/core";
    import { createPostgreSQLDriver } from "@dboot/postgresql";

    const db = createDBoot({
      drivers: [createPostgreSQLDriver()],
      connections: {
        primary: {
          engine: "postgresql",
          config: { connectionString: process.env.DATABASE_URL! }
        }
      }
    });

    await db.initialize();

    try {
      const pool = await db.connect("primary");
      const result = await pool.query("SELECT NOW() AS current_time");
      console.log(result.rows[0]);
    } finally {
      await db.shutdown();
    }

`initialize()` validates configuration but does not open physical database connections. `connect(name)` opens the requested connection.

## Framework Integrations

### NestJS

`@dboot/nestjs` provides `DBootModule.forRoot()`, `DBootModule.forRootAsync()`, dependency injection, and automatic lifecycle management.

See [NestJS documentation](./packages/adapters/nestjs/README.md).

### Express

`@dboot/express` initializes DBoot and provides middleware that attaches the DBoot instance to Express requests.

See [Express documentation](./packages/adapters/express/README.md).

## Architecture

    Application
        |
        +-- Framework adapter (optional)
        |      +-- NestJS
        |      +-- Express
        |
        v
      DBoot Core
        |
        +-- Configuration validation
        +-- Driver registry
        +-- Named connections
        +-- Lifecycle management
        +-- Logging and errors
        |
        v
      Database drivers
        +-- PostgreSQL -> pg.Pool
        +-- MySQL      -> mysql2/promise Pool
        +-- MongoDB    -> MongoClient

Core manages connection infrastructure. Drivers manage database-specific configuration and native resources. Framework adapters connect Core lifecycle to the host framework.

## Native Database APIs

DBoot deliberately preserves native database clients:

- PostgreSQL returns `pg.Pool`.
- MySQL returns `mysql2/promise` Pool.
- MongoDB returns `MongoClient`.

Queries, transactions, sessions, and database-specific operations use native APIs. DBoot does not currently provide a unified query or transaction abstraction.

## Lifecycle

| Method | Responsibility |
| --- | --- |
| `initialize()` | Validate registered connection configurations |
| `connect(name)` | Open a named native connection |
| `getNativeConnection(name)` | Retrieve an already-connected native client |
| `getConnection(name)` | Retrieve connection metadata |
| `getConnections()` | List registered connection metadata |
| `hasConnection(name)` | Check whether a connection is registered |
| `disconnect(name)` | Close one managed connection |
| `shutdown()` | Release managed resources and dispose the instance |

The Core API uses lazy connections. NestJS and Express integrations connect configured connections during startup.

## Documentation

- [Core API](./packages/core/README.md)
- [PostgreSQL Driver](./packages/drivers/postgresql/README.md)
- [MySQL Driver](./packages/drivers/mysql/README.md)
- [MongoDB Driver](./packages/drivers/mongodb/README.md)
- [NestJS Integration](./packages/adapters/nestjs/README.md)
- [Express Integration](./packages/adapters/express/README.md)
- [Specification](./specification/)

## Development

    npm ci
    npm run build
    npm run pack:check

## Contributing

Contributions are welcome. Please review the specification, preserve Core framework independence, and include tests for behavioral changes.

## License

Apache-2.0. See [LICENSE](./LICENSE).
