# @dboot/core

Core runtime for DBoot — a database bootstrap and lifecycle management SDK for Node.js and TypeScript.

DBoot Core provides a unified contract for database drivers, named connection registration, configuration validation, lazy connection management, lifecycle control, structured errors and logging.

Database-specific operations remain available through each driver native client.

## Features

- Database driver contracts
- Multiple named connections
- Driver registration and selection
- Asynchronous configuration validation
- Lazy native connection initialization
- Connection and instance lifecycle management
- Native client access
- Structured errors
- Configurable lifecycle logging
- TypeScript-first API

## Requirements

- Node.js >= 22
- An installed DBoot driver for each database engine you use

## Installation

\`\`\`bash
npm install @dboot/core
\`\`\`

Install the database driver packages separately.

## Quick Start

Example using PostgreSQL:

\`\`\`ts
import { createDBoot } from "@dboot/core";
import { createPostgreSQLDriver } from "@dboot/postgresql";

const db = createDBoot({
  drivers: [createPostgreSQLDriver()],
  connections: {
    primary: {
      engine: "postgresql",
      config: {
        connectionString: process.env.DATABASE_URL!
      }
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
\`\`\`

## Creating a DBoot Instance

\`createDBoot()\` accepts an options object:

\`\`\`ts
const db = createDBoot({
  drivers: [],
  connections: {},
  logging: {
    enabled: true,
    level: "info",
    timestamp: true
  }
});
\`\`\`

### Options

| Option | Description |
| --- | --- |
| \`drivers\` | Registered database driver implementations |
| \`connections\` | Named connection definitions |
| \`logging\` | Optional logging configuration |

Drivers should be provided as a const tuple when you want TypeScript to preserve precise native connection types.

## Connection Definitions

Each connection has a unique name and a definition containing:

- \`engine\`: Database engine identifier.
- \`driver\`: Optional driver identifier when multiple drivers support the same engine.
- \`config\`: Driver-specific configuration.

\`\`\`ts
connections: {
  primary: {
    engine: "postgresql",
    config: {
      connectionString: process.env.DATABASE_URL!
    }
  }
}
\`\`\`

When only one registered driver supports an engine, the driver identifier can be omitted.

## Multiple Connections

DBoot supports multiple named connections and different database engines in one instance.

\`\`\`ts
const db = createDBoot({
  drivers: [
    createPostgreSQLDriver(),
    createMySQLDriver()
  ],
  connections: {
    primary: {
      engine: "postgresql",
      config: {
        connectionString: process.env.POSTGRES_URL!
      }
    },
    legacy: {
      engine: "mysql",
      config: process.env.MYSQL_URL!
    }
  }
});
\`\`\`

Each connection is tracked independently.

## Lifecycle

The recommended lifecycle is:

1. Create the DBoot instance.
2. Call \`initialize()\` to validate registered connection configurations.
3. Call \`connect(name)\` when a native connection is needed.
4. Use the returned native client.
5. Call \`disconnect(name)\` when an individual connection should be released.
6. Call \`shutdown()\` when the instance is no longer needed.

### Instance States

- \`created\`
- \`initializing\`
- \`ready\`
- \`shutting_down\`
- \`disposed\`
- \`failed\`

### Connection States

- \`registered\`
- \`connecting\`
- \`connected\`
- \`disconnecting\`
- \`disconnected\`
- \`failed\`

### Important Lifecycle Behavior

- \`initialize()\` validates configurations; it does not establish database connections.
- \`connect(name)\` establishes the native connection on demand.
- Concurrent connection requests for the same connection share the pending connection operation.
- Calling \`connect(name)\` for an already-connected connection returns its existing native client.
- Lifecycle operations that require a ready instance cannot be used before initialization.
- \`shutdown()\` releases native resources and disposes the instance.

## API Reference

### Instance Creation

\`createDBoot(options)\`

Creates and returns a DBoot instance.

### Initialization

\`initialize(): Promise<void>\`

Validates all registered connection configurations and prepares the instance.

### Connect

\`connect(name): Promise<NativeConnection>\`

Connects to a named database and returns its native client.

The returned type is inferred from the registered driver.

### Get Native Connection

\`getNativeConnection(name): NativeConnection\`

Returns the native client of an already-connected connection.

This method is synchronous and requires the connection to be connected.

### Get Connection Information

\`getConnection(name): ConnectionInfo\`

Returns metadata for a named connection.

### List Connections

\`getConnections(): ConnectionInfo[]\`

Returns metadata for all registered connections.

### Check Connection Registration

\`hasConnection(name): boolean\`

Checks whether a connection name is registered.

### Disconnect

\`disconnect(name): Promise<void>\`

Disconnects and releases the native resource for the selected connection.

### Shutdown

\`shutdown(): Promise<void>\`

Releases managed native resources and disposes the DBoot instance.

## Driver Contract

A database driver implements the \`DatabaseDriver\` contract:

\`\`\`ts
interface DatabaseDriver<TConfig, TNative, TEngine, TId> {
  readonly id: TId;
  readonly engine: TEngine;
  readonly capabilities: readonly string[];

  validate(config: TConfig): void | Promise<void>;
  connect(config: TConfig): Promise<TNative>;
  disconnect(native: TNative): Promise<void>;
}
\`\`\`

Drivers are responsible for validating their configuration, creating native clients and releasing their resources.

DBoot Core manages registration, connection selection and lifecycle orchestration.

## Native Database Operations

DBoot intentionally does not introduce an ORM or a universal query builder.

Use the native client returned by the selected driver for database-specific operations.

For example, PostgreSQL queries use the native \`pg.Pool\` API, while MongoDB operations use the native \`MongoClient\` API.

Transactions and query execution are handled through the selected database client.

## Logging

Logging can be configured through the \`logging\` option.

| Option | Type | Default |
| --- | --- | --- |
| \`enabled\` | boolean | \`true\` |
| \`level\` | \`debug\`, \`info\`, \`warn\`, \`error\` | \`info\` |
| \`timestamp\` | boolean | \`true\` |

DBoot emits structured lifecycle events, including:

- \`instance.ready\`
- \`connection.connected\`
- \`connection.disconnected\`
- \`instance.disposed\`

## Errors

DBoot exports the \`DBootError\` class.

Errors expose structured information:

- \`code\`: Machine-readable error code.
- \`category\`: Error category.
- \`connectionName\`: Optional related connection name.
- \`cause\`: Original underlying error when available.

Available error categories include:

- \`configuration\`
- \`driver\`
- \`connection\`
- \`lifecycle\`
- \`query\`
- \`transaction\`
- \`monitoring\`
- \`registry\`

Driver-specific configuration and connection errors may be wrapped by Core lifecycle errors.

## Exports

DBoot Core exports:

- \`createDBoot\`
- \`DBootError\`
- \`AnyDatabaseDriver\`
- \`ConnectionDefinition\`
- \`ConnectionDefinitionFor\`
- \`ConnectionDefinitions\`
- \`ConnectionInfo\`
- \`ConnectionState\`
- \`DatabaseDriver\`
- \`DBoot\`
- \`DBootOptions\`
- \`ErrorCategory\`
- \`InstanceState\`
- \`LoggingOptions\`
- \`NativeForConnection\`

## Related Packages

- [PostgreSQL Driver](https://www.npmjs.com/package/@dboot/postgresql)
- [MySQL Driver](https://www.npmjs.com/package/@dboot/mysql)
- [MongoDB Driver](https://www.npmjs.com/package/@dboot/mongodb)

## License

Apache-2.0
