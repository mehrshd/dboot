# DBoot

**Database Bootstrap & Management Infrastructure**

DBoot is a database connection management infrastructure designed to provide a consistent foundation for initializing, managing, and monitoring multiple database connections.

It is built around a language-independent specification, with native SDKs for each supported programming language.

> **Early Development — v0.1.0**
>
> The TypeScript SDK and PostgreSQL, MySQL, and MongoDB drivers are implemented. The packages have not been published to npm yet. APIs and specifications may evolve before the first stable release.

---

## Why DBoot?

Database connection setup and lifecycle management often become repetitive across projects.

DBoot provides a shared infrastructure for:

- Managing multiple named database connections.
- Supporting multiple database engines in one application.
- Lazy connection initialization.
- Centralized connection lifecycle management.
- Consistent configuration validation and error handling.
- Built-in logging with configurable levels.
- Native database clients and APIs without forcing a common query abstraction.

DBoot focuses on connection infrastructure, not data access abstraction.

It is **not** an ORM, query builder, migration tool, or repository layer.

## Packages

DBoot is distributed as separate packages so applications only install the database drivers they actually need.

| Package | Description |
| --- | --- |
| `@dboot/core` | Shared runtime, registry, lifecycle, logging, and contracts |
| `@dboot/postgresql` | PostgreSQL driver using `pg` |
| `@dboot/mysql` | MySQL driver using `mysql2` |
| `@dboot/mongodb` | MongoDB driver using the official `mongodb` driver |

### Installation

The packages are not published yet. Installation commands below represent the intended npm installation after publication.

**PostgreSQL only**

```bash
npm install @dboot/core @dboot/postgresql
```

**MySQL only**

```bash
npm install @dboot/core @dboot/mysql
```

**MongoDB only**

```bash
npm install @dboot/core @dboot/mongodb
```

**All supported databases**

```bash
npm install @dboot/core @dboot/postgresql @dboot/mysql @dboot/mongodb
```

### Why separate packages?

The Core package contains shared infrastructure and does not depend on database clients.

Each driver is maintained independently and depends only on its corresponding native client.

This separation means:

- PostgreSQL applications do not need to install MySQL or MongoDB clients.
- MySQL applications do not need PostgreSQL or MongoDB clients.
- MongoDB applications do not need SQL database clients.
- Applications using multiple database engines can install multiple drivers.
- Core remains independent of database-specific implementations.

---

## Quick Start

The following example demonstrates the intended API.

```ts
import { createDBoot } from "@dboot/core";
import { createPostgreSQLDriver } from "@dboot/postgresql";

const db = createDBoot({
  drivers: [createPostgreSQLDriver()],

  connections: {
    main: {
      engine: "postgresql",
      config: {
        host: "localhost",
        port: 5432,
        database: "my_app",
        user: "postgres",
        password: process.env.DB_PASSWORD,
      },
    },
  },
});

// Validate configuration and initialize DBoot.
await db.initialize();

// Open the physical connection lazily.
const pool = await db.connect("main");

// Use the native PostgreSQL client.
const result = await pool.query("SELECT NOW()");

console.log(result.rows);

// Close managed connections.
await db.shutdown();
```

DBoot does not replace native database APIs. The connection returned by `connect()` is the native client or pool provided by the corresponding driver.

## Passwordless Authentication

DBoot does not require every connection to have a password.

If the database server supports passwordless authentication, simply omit the password from the configuration.

```ts
const db = createDBoot({
  drivers: [createPostgreSQLDriver()],

  connections: {
    local: {
      engine: "postgresql",
      config: {
        host: "localhost",
        port: 5432,
        database: "my_app",
        user: "postgres",
      },
    },
  },
});
```

Authentication is handled by the native database client and the database server.

DBoot does not generate fake passwords, bypass authentication, or suppress authentication errors returned by the database.

For production environments, use environment variables or a dedicated secrets manager for credentials.

DBoot does not automatically load `.env` files. It reads configuration supplied by the application.

---

## Multiple Connections

An application can register multiple connections, including multiple connections using the same database engine.

```ts
const db = createDBoot({
  drivers: [
    createPostgreSQLDriver(),
    createMySQLDriver(),
  ],

  connections: {
    primary: {
      engine: "postgresql",
      config: {
        host: "localhost",
        port: 5432,
        database: "main_db",
        user: "postgres",
      },
    },

    analytics: {
      engine: "mysql",
      config: {
        host: "localhost",
        port: 3306,
        database: "analytics",
        user: "root",
      },
    },
  },
});

await db.initialize();

const primary = await db.connect("primary");
const analytics = await db.connect("analytics");

await db.shutdown();
```

Connection names are application-defined. DBoot does not impose fixed names such as `default`, `primary`, or `secondary`.

## Connection Lifecycle

DBoot separates configuration initialization from physical database connections.

| Method | Responsibility |
| --- | --- |
| `initialize()` | Validates configurations and initializes the runtime |
| `connect(name)` | Opens a named connection when requested |
| `getConnection(name)` | Retrieves a managed connection |
| `getConnections()` | Lists registered connections |
| `hasConnection(name)` | Checks whether a connection is registered |
| `getNativeConnection(name)` | Retrieves the underlying native connection |
| `disconnect(name)` | Closes a specific connection |
| `shutdown()` | Closes managed connections and shuts down the runtime |

Connections are opened lazily. Calling `initialize()` does not automatically establish physical database connections.

## Logging

DBoot includes a built-in logger enabled by default.

Logging can be configured through the factory options:

```ts
const db = createDBoot({
  drivers: [createPostgreSQLDriver()],

  logging: {
    enabled: true,
    level: "info",
    timestamp: true,
  },
});
```

Logging can be disabled or configured to use a different level.

Sensitive credentials and query parameter values should not be exposed in logs.

---

## Framework Compatibility

DBoot Core is framework-independent.

It does not require Express, NestJS, Fastify, or another application framework.

The runtime can be initialized during application startup and shut down during application termination.

For example, an Express application can initialize DBoot before starting its HTTP server and call `shutdown()` when the process receives a termination signal.

NestJS applications can follow the same principle through application lifecycle hooks.

Framework-specific adapters are planned as optional integrations. They are not currently included in the initial implementation.

The underlying Core API is intended to remain independent of framework-specific behavior.

## Language Support

DBoot is designed around a language-independent specification.

The initial implementation targets TypeScript and Node.js.

Future SDKs may target:

- Python
- Go
- Rust
- Java and Kotlin
- PHP
- C#
- Other ecosystems

Each SDK is expected to provide native, idiomatic APIs while following the shared specification and conformance requirements.

The goal is consistent behavior across languages, not a shared runtime or cross-language bridge.

---

## Architecture

DBoot is organized into three main layers:

```text
Application
    |
    v
DBoot SDK
    |
    +-- Core
    |     |
    |     +-- Configuration
    |     +-- Registry
    |     +-- Lifecycle
    |     +-- Logging
    |     +-- Monitoring
    |     +-- Error handling
    |
    +-- Database Drivers
          |
          +-- PostgreSQL
          +-- MySQL
          +-- MongoDB
```

The Core manages shared infrastructure and communicates with drivers through defined contracts.

Drivers handle database-specific configuration, validation, connection establishment, and native client lifecycle.

The application remains free to use each database's native API.

## Repository Structure

```text
dboot/
├── packages/
│   ├── core/
│   │   ├── src/
│   │   └── test/
│   │
│   ├── drivers/
│   │   ├── postgresql/
│   │   ├── mysql/
│   │   └── mongodb/
│   │
│   └── adapters/
│
├── specification/
│   ├── core/
│   └── drivers/
│
├── docs/
├── .github/
│   └── workflows/
│
├── package.json
├── package-lock.json
├── README.md
└── LICENSE
```

The `specification/` directory defines language-independent contracts and expected behavior.

The `packages/` directory contains language-specific implementations and database drivers.

The `adapters/` directory is reserved for optional framework integrations.

---

## Development

### Requirements

- Node.js 22 or newer
- npm
- Git

### Setup

```bash
git clone https://github.com/mehrshd/dboot.git
cd dboot
npm ci
```

### Build

```bash
npm run build
```

### Run Tests

```bash
npm run test:core
npm run test:postgresql
npm run test:mysql
npm run test:mongodb
```

### Type Checking

```bash
npm run typecheck:core
npm run typecheck:api
npm run typecheck:postgresql
npm run typecheck:mysql
npm run typecheck:mongodb
```

### Integrity Verification

```bash
npm run verify:guard
```

This verifies the integrity of protected specification and Core files.

### Package Verification

```bash
npm run pack:check
```

This checks whether the packages can be prepared for distribution.

### Full Build

```bash
npm run build
```

Run the relevant tests, type checks, integrity verification, and package checks before submitting changes.

---

## Specification and Conformance

The specification is the source of truth for DBoot behavior.

It defines shared expectations for:

- Core contracts
- Connection configuration
- Registry behavior
- Lifecycle management
- Driver interfaces
- SQL and document database capabilities
- Transactions
- Error handling

SDK implementations should follow the specification and pass the relevant conformance tests.

See the [`specification/`](./specification) directory for details.

## Security

Security is part of the project's design.

- Never commit credentials, private keys, or production secrets.
- Use environment variables or secrets managers for sensitive configuration.
- Avoid exposing credentials and sensitive query parameters in logs.
- Validate connection configuration before opening physical connections.
- Report security vulnerabilities privately rather than through public issues.

See [SECURITY.md](./SECURITY.md) for the security reporting policy.

## Contributing

Contributions are welcome.

Before submitting changes:

1. Review the specification.
2. Keep Core independent of database-specific clients.
3. Keep drivers aligned with their native database APIs.
4. Add or update tests for behavioral changes.
5. Run relevant verification commands.
6. Explain architectural changes and their impact.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for contribution guidelines.

## Roadmap

The project is under active development.

Planned areas include:

- Stabilizing the TypeScript SDK.
- Expanding database driver capabilities.
- Building optional framework adapters.
- Improving cross-language conformance tests.
- Developing native SDKs for additional languages.
- Publishing stable packages to npm.

Roadmap items are plans, not currently available features.

## License

DBoot is licensed under the [Apache License 2.0](./LICENSE).

## Support

For questions, bug reports, and feature requests, use the project's GitHub repository:

[github.com/mehrshd/dboot](https://github.com/mehrshd/dboot)

---

**DBoot — Database Bootstrap & Management.**