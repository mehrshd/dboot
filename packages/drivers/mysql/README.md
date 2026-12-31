# @dboot/mysql

MySQL driver for [DBoot](https://github.com/mehrshd/dboot), a database bootstrap and lifecycle management SDK for Node.js and TypeScript.

This package integrates DBoot with the native \`mysql2/promise\` client and connection pool.

## Features

- Native MySQL integration through \`mysql2\`
- Promise-based connection pooling
- Parameterized query support
- Basic transaction support
- Connection URI or object configuration
- Configuration validation
- Lazy connection initialization
- Automatic pool cleanup through DBoot lifecycle
- Full TypeScript types

## Requirements

- Node.js >= 22
- MySQL server
- A MySQL connection configuration supported by \`mysql2\`

## Installation

\`\`\`bash
npm install @dboot/core @dboot/mysql
\`\`\`

## Quick Start

\`\`\`ts
import { createDBoot } from "@dboot/core";
import { createMySQLDriver } from "@dboot/mysql";

const db = createDBoot({
  drivers: [createMySQLDriver()],
  connections: {
    primary: {
      engine: "mysql",
      config: process.env.DATABASE_URL!
    }
  }
});

await db.initialize();

const pool = await db.connect("primary");

const [rows] = await pool.query(
  "SELECT ? AS message",
  ["Hello from DBoot"]
);

console.log(rows);

await db.shutdown();
\`\`\`

## Configuration

The driver accepts either a connection URI or native \`mysql2\` pool options.

### Connection URI

\`\`\`ts
config: process.env.DATABASE_URL!
\`\`\`

Example:

\`\`\`env
DATABASE_URL=mysql://user:password@localhost:3306/app
\`\`\`

The driver accepts \`mysql:\` and \`mysql2:\` URL protocols.

### Pool options

\`\`\`ts
config: {
  host: "localhost",
  port: 3306,
  user: "app",
  password: process.env.DB_PASSWORD,
  database: "app",
  waitForConnections: true,
  connectionLimit: 10,
  maxIdle: 10,
  idleTimeout: 60000,
  queueLimit: 0
}
\`\`\`

These options follow the native \`mysql2\` PoolOptions API. Refer to the [mysql2 documentation](https://sidorares.github.io/node-mysql2/docs) for the complete configuration reference.

## Multiple Connections

You can register multiple MySQL connections with independent names and configurations.

\`\`\`ts
const db = createDBoot({
  drivers: [createMySQLDriver()],
  connections: {
    primary: {
      engine: "mysql",
      config: process.env.PRIMARY_DATABASE_URL!
    },
    reporting: {
      engine: "mysql",
      config: {
        host: "localhost",
        user: "reporting",
        password: process.env.REPORTING_DB_PASSWORD,
        database: "reports"
      }
    }
  }
});

await db.initialize();

const primaryPool = await db.connect("primary");
const reportingPool = await db.connect("reporting");

await db.shutdown();
\`\`\`

Each connection is managed independently by DBoot.

## Lifecycle

DBoot manages the native pool lifecycle.

- \`initialize()\`: Validates the configured connection settings. Does not establish database connections.
- \`connect(name)\`: Creates the native pool and verifies that a connection can be acquired.
- \`getNativeConnection(name)\`: Returns an already-connected native \`mysql2\` pool.
- \`disconnect(name)\`: Ends the selected pool.
- \`shutdown()\`: Releases all initialized native connection resources.

Connections are lazy: defining a connection does not immediately establish a database connection.

## Native Queries

DBoot preserves the native \`mysql2/promise\` API.

\`\`\`ts
const pool = db.getNativeConnection("primary");

const [rows] = await pool.execute(
  "SELECT id, email FROM users WHERE id = ?",
  [userId]
);

console.log(rows);
\`\`\`

Use the native client for prepared statements, transactions and MySQL-specific functionality.

## Capabilities

The driver currently declares these capabilities:

- \`query.execution\`
- \`query.parameterized\`
- \`connection.pooling\`
- \`transaction.basic\`

These identifiers describe declared driver capabilities. They do not add a separate query or transaction API to DBoot.

## TypeScript

The package exports:

- \`createMySQLDriver()\`
- \`MySQLConfig\`

\`MySQLConfig\` accepts native \`mysql2\` PoolOptions or a connection URI string.

## Logging and Errors

DBoot Core provides lifecycle logging and structured errors. Logging can be configured through the Core instance options.

Driver configuration errors use the code:

- \`MYSQL_CONFIGURATION_INVALID\`

Connection and lifecycle errors are reported by DBoot Core as \`DBootError\` instances.

## Dependencies

- \`@dboot/core\`
- \`mysql2\`

## Related Documentation

- [DBoot repository](https://github.com/mehrshd/dboot)
- [DBoot Core](https://www.npmjs.com/package/@dboot/core)
- [mysql2 documentation](https://sidorares.github.io/node-mysql2/docs)

## License

Apache-2.0
