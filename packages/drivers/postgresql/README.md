# @dboot/postgresql

PostgreSQL driver for [DBoot](https://github.com/mehrshd/dboot), a database bootstrap and lifecycle management SDK for Node.js and TypeScript.

This package integrates DBoot with the native \`pg\` client and its connection pool.

## Features

- Native PostgreSQL integration through \`pg\`
- Connection pooling
- Parameterized query support
- Basic transaction support
- Configuration validation
- Lazy connection initialization
- Automatic pool cleanup through DBoot lifecycle
- Full TypeScript types

## Requirements

- Node.js >= 22
- PostgreSQL server
- A PostgreSQL connection configuration supported by \`pg\`

## Installation

\`\`\`bash
npm install @dboot/core @dboot/postgresql
\`\`\`

## Quick Start

\`\`\`ts
import { createDBoot } from "@dboot/core";
import { createPostgreSQLDriver } from "@dboot/postgresql";

const db = createDBoot({
  drivers: [createPostgreSQLDriver()],
  connections: {
    primary: {
      engine: "postgresql",
      config: {
        connectionString: process.env.DATABASE_URL
      }
    }
  }
});

await db.initialize();

const pool = await db.connect("primary");

const result = await pool.query(
  "SELECT $1::text AS message",
  ["Hello from DBoot"]
);

console.log(result.rows);

await db.shutdown();
\`\`\`

## Configuration

The driver accepts the native \`pg.PoolConfig\` configuration type.

### Connection string

\`\`\`ts
config: {
  connectionString: process.env.DATABASE_URL
}
\`\`\`

Example environment variable:

\`\`\`env
DATABASE_URL=postgresql://user:password@localhost:5432/app
\`\`\`

### Individual connection options

\`\`\`ts
config: {
  host: "localhost",
  port: 5432,
  user: "app",
  password: process.env.DB_PASSWORD,
  database: "app",
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
}
\`\`\`

These options follow the native \`pg\` PoolConfig API. Refer to the [node-postgres documentation](https://node-postgres.com/apis/pool) for the complete configuration reference.

## Multiple Connections

You can define multiple PostgreSQL connections with different names.

\`\`\`ts
const db = createDBoot({
  drivers: [createPostgreSQLDriver()],
  connections: {
    primary: {
      engine: "postgresql",
      config: {
        connectionString: process.env.PRIMARY_DATABASE_URL
      }
    },
    analytics: {
      engine: "postgresql",
      config: {
        connectionString: process.env.ANALYTICS_DATABASE_URL
      }
    }
  }
});

await db.initialize();

const primaryPool = await db.connect("primary");
const analyticsPool = await db.connect("analytics");

await db.shutdown();
\`\`\`

Each connection has its own pool and lifecycle.

## Lifecycle

DBoot manages the pool lifecycle.

- \`initialize()\`: Validates the configured connection settings. Does not establish database connections.
- \`connect(name)\`: Creates and verifies the native pool connection on demand.
- \`getNativeConnection(name)\`: Returns an already-connected native \`pg.Pool\`.
- \`disconnect(name)\`: Ends the selected pool.
- \`shutdown()\`: Releases all initialized native connection resources.

Connections are lazy: defining a connection does not immediately create a pool connection.

## Native Queries

DBoot does not replace the native PostgreSQL API.

\`\`\`ts
const pool = db.getNativeConnection("primary");

const users = await pool.query(
  "SELECT id, email FROM users WHERE id = $1",
  [userId]
);
\`\`\`

Use the native \`pg\` APIs for queries, transactions, cursors and other PostgreSQL-specific operations.

## Capabilities

The driver currently declares these capabilities:

- \`query.execution\`
- \`query.parameterized\`
- \`connection.pooling\`
- \`transaction.basic\`

These identifiers describe declared driver capabilities. They do not add a separate query or transaction API to DBoot.

## TypeScript

The package exports:

- \`createPostgreSQLDriver()\`
- \`PostgreSQLConfig\`

\`PostgreSQLConfig\` is an alias of the native \`pg.PoolConfig\` type.

## Logging and Errors

DBoot Core provides lifecycle logging and structured errors. Logging can be configured through the Core instance options.

Driver configuration errors use the code:

- \`POSTGRESQL_CONFIGURATION_INVALID\`

Connection and lifecycle errors are reported by DBoot Core as \`DBootError\` instances.

## Dependencies

- \`@dboot/core\`
- \`pg\`
- \`@types/pg\`

## Related Documentation

- [DBoot repository](https://github.com/mehrshd/dboot)
- [DBoot Core](https://www.npmjs.com/package/@dboot/core)
- [node-postgres](https://node-postgres.com/)

## License

Apache-2.0
