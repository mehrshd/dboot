# @dboot/express

Express integration for [DBoot](https://github.com/mehrshd/dboot).

This adapter initializes DBoot, connects configured database connections, and exposes middleware that makes the DBoot instance available on Express requests.

It is database-agnostic and works with compatible DBoot drivers.

## Requirements

- Node.js >= 22
- Express 4 or 5
- `@dboot/core`
- At least one DBoot database driver

## Installation

    npm install express @dboot/core @dboot/express @dboot/postgresql

## Quick Start

    import express from "express";
    import { createDBootExpress } from "@dboot/express";
    import { createPostgreSQLDriver } from "@dboot/postgresql";

    const dboot = await createDBootExpress({
      drivers: [createPostgreSQLDriver()],
      connections: {
        primary: {
          engine: "postgresql",
          config: { connectionString: process.env.DATABASE_URL! }
        }
      }
    });

    const app = express();
    app.use(dboot.middleware);

    app.get("/health", async (req, res, next) => {
      try {
        const pool = req.dboot!.getNativeConnection("primary");
        await pool.query("SELECT 1");
        res.json({ database: "connected" });
      } catch (error) {
        next(error);
      }
    });

    const server = app.listen(3000);

`createDBootExpress()` is asynchronous. It initializes DBoot and connects configured connections before returning.

## Accessing DBoot in Routes

The middleware attaches the DBoot instance to `req.dboot`.

    app.get("/users", async (req, res, next) => {
      try {
        const pool = req.dboot!.getNativeConnection("primary");
        const result = await pool.query("SELECT id, email FROM users");
        res.json(result.rows);
      } catch (error) {
        next(error);
      }
    });

Register `dboot.middleware` before routes that depend on `req.dboot`. The request property is optional in the Express type declaration because requests outside this middleware may not have it.

## Configuration

`createDBootExpress(options)` accepts the same options as `createDBoot()`:

- `drivers`: Registered DBoot driver instances.
- `connections`: Named database connection definitions.
- `logging`: Optional Core logging configuration.

MySQL example:

    import { createMySQLDriver } from "@dboot/mysql";

    const dboot = await createDBootExpress({
      drivers: [createMySQLDriver()],
      connections: {
        primary: {
          engine: "mysql",
          config: process.env.DATABASE_URL!
        }
      }
    });

## Multiple Databases

Register multiple drivers and connections in one instance. Each driver retains its native client type and database-specific API.

## Shutdown

Call `shutdown()` when the HTTP server is stopping:

    const server = app.listen(3000);

    process.once("SIGTERM", () => {
      server.close(async () => {
        await dboot.shutdown();
      });
    });

The adapter attempts to release connections already opened if initialization fails.

## API

### `createDBootExpress(options)`

Returns a promise resolving to a `DBootExpressInstance`.

### `DBootExpressInstance`

| Property | Description |
| --- | --- |
| `db` | Managed DBoot instance |
| `middleware` | Middleware that attaches DBoot to the request |
| `shutdown()` | Releases managed connections and shuts down DBoot |

### Request typing

The adapter augments Express `Request` with an optional `dboot?: DBoot` property.

## Important Notes

- The adapter does not provide an ORM or unified query API.
- Queries and transactions use native database clients.
- Configured connections are opened during adapter initialization.
- Register middleware before routes that access `req.dboot`.
- Call `shutdown()` during application termination.

## Related Packages

- [DBoot Core](https://www.npmjs.com/package/@dboot/core)
- [PostgreSQL](https://www.npmjs.com/package/@dboot/postgresql)
- [MySQL](https://www.npmjs.com/package/@dboot/mysql)
- [MongoDB](https://www.npmjs.com/package/@dboot/mongodb)
- [Repository](https://github.com/mehrshd/dboot)

## License

Apache-2.0
