# @dboot/mongodb

MongoDB driver for [DBoot](https://github.com/mehrshd/dboot), a database bootstrap and lifecycle management SDK for Node.js and TypeScript.

This package integrates DBoot with the official MongoDB Node.js driver.

## Features

- Native MongoDB integration through \`mongodb\`
- MongoClient lifecycle management
- Native MongoDB client options
- Document operations
- Native session support
- Configuration validation
- Lazy connection initialization
- Automatic client cleanup through DBoot lifecycle
- Full TypeScript types

## Requirements

- Node.js >= 22
- MongoDB server or compatible MongoDB deployment
- A valid MongoDB connection URI

## Installation

\`\`\`bash
npm install @dboot/core @dboot/mongodb
\`\`\`

## Quick Start

\`\`\`ts
import { createDBoot } from "@dboot/core";
import { createMongoDBDriver } from "@dboot/mongodb";

const db = createDBoot({
  drivers: [createMongoDBDriver()],
  connections: {
    primary: {
      engine: "mongodb",
      config: {
        uri: process.env.DATABASE_URL!
      }
    }
  }
});

await db.initialize();

const client = await db.connect("primary");

const database = client.db("app");
const users = database.collection("users");

const result = await users.findOne({
  email: "user@example.com"
});

console.log(result);

await db.shutdown();
\`\`\`

## Configuration

The driver accepts a \`MongoDBConfig\` object.

### Connection URI

\`\`\`ts
config: {
  uri: process.env.DATABASE_URL!
}
\`\`\`

Example:

\`\`\`env
DATABASE_URL=mongodb://user:password@localhost:27017
\`\`\`

For MongoDB Atlas, use the connection URI provided by your deployment.

### Client options

You can pass native MongoDB client options through the \`options\` property.

\`\`\`ts
config: {
  uri: process.env.DATABASE_URL!,
  options: {
    maxPoolSize: 20,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 5000
  }
}
\`\`\`

These options follow the native \`MongoClientOptions\` API. Refer to the [MongoDB Node.js driver documentation](https://www.mongodb.com/docs/drivers/node/current/) for the complete configuration reference.

The driver validates that \`minPoolSize\` does not exceed \`maxPoolSize\` when both values are provided.

## Multiple Connections

Multiple MongoDB connections can be registered using different connection names.

\`\`\`ts
const db = createDBoot({
  drivers: [createMongoDBDriver()],
  connections: {
    primary: {
      engine: "mongodb",
      config: {
        uri: process.env.PRIMARY_MONGODB_URI!
      }
    },
    analytics: {
      engine: "mongodb",
      config: {
        uri: process.env.ANALYTICS_MONGODB_URI!,
        options: {
          maxPoolSize: 10
        }
      }
    }
  }
});

await db.initialize();

const primaryClient = await db.connect("primary");
const analyticsClient = await db.connect("analytics");

await db.shutdown();
\`\`\`

Each connection owns an independent MongoDB client.

## Lifecycle

DBoot manages the native MongoDB client lifecycle.

- \`initialize()\`: Validates the configured MongoDB settings. Does not establish a network connection.
- \`connect(name)\`: Creates the MongoClient and establishes the connection.
- \`getNativeConnection(name)\`: Returns an already-connected native \`MongoClient\`.
- \`disconnect(name)\`: Closes the selected MongoDB client.
- \`shutdown()\`: Closes all initialized native clients.

Connections are lazy: defining a connection does not immediately connect to MongoDB.

## Native Operations

DBoot does not introduce an ORM or replace the MongoDB API.

\`\`\`ts
const client = db.getNativeConnection("primary");

const database = client.db("app");
const users = database.collection("users");

await users.insertOne({
  email: "user@example.com",
  createdAt: new Date()
});
\`\`\`

Use the native MongoDB driver for collections, aggregation pipelines, indexes, sessions and transactions.

## Sessions and Transactions

The driver declares native session support. Access the MongoDB client and use its native session API:

\`\`\`ts
const client = db.getNativeConnection("primary");
const session = client.startSession();

try {
  session.startTransaction();

  await client.db("app").collection("users").updateOne(
    { email: "user@example.com" },
    { $set: { verified: true } },
    { session }
  );

  await session.commitTransaction();
} catch (error) {
  await session.abortTransaction();
  throw error;
} finally {
  await session.endSession();
}
\`\`\`

Transaction availability depends on the MongoDB deployment configuration.

## Capabilities

The driver currently declares these capabilities:

- \`document.operations\`
- \`session.native\`

These identifiers describe declared driver capabilities. They do not add a separate document or transaction API to DBoot.

## TypeScript

The package exports:

- \`createMongoDBDriver()\`
- \`MongoDBConfig\`

\`MongoDBConfig\` contains:

- \`uri: string\`
- \`options?: MongoClientOptions\`

## Logging and Errors

DBoot Core provides lifecycle logging and structured errors. Logging can be configured through the Core instance options.

Driver configuration errors use the code:

- \`MONGODB_CONFIGURATION_INVALID\`

Connection and lifecycle errors are reported by DBoot Core as \`DBootError\` instances.

## Dependencies

- \`@dboot/core\`
- \`mongodb\`

## Related Documentation

- [DBoot repository](https://github.com/mehrshd/dboot)
- [DBoot Core](https://www.npmjs.com/package/@dboot/core)
- [MongoDB Node.js driver](https://www.mongodb.com/docs/drivers/node/current/)

## License

Apache-2.0
