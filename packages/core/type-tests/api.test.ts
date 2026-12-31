import { createDBoot } from "../src/index.ts";
import type { DatabaseDriver } from "../src/types.ts";

interface PostgresConfig {
  readonly connectionString: string;
}

interface PostgresPool {
  query(sql: string): Promise<unknown>;
}

interface AlternatePostgresPool {
  release(): void;
}

interface MongoConfig {
  readonly uri: string;
}

interface MongoClient {
  connect(): Promise<void>;
}

const postgresDriver: DatabaseDriver<
  PostgresConfig,
  PostgresPool,
  "postgres",
  "postgresql"
> = {
  id: "postgresql",
  engine: "postgres",
  capabilities: ["query.execution"],
  validate() {},
  async connect() {
    return { query: async () => ({}) };
  },
  async disconnect() {}
};

const alternatePostgresDriver: DatabaseDriver<
  PostgresConfig,
  AlternatePostgresPool,
  "postgres",
  "postgresql-alternate"
> = {
  id: "postgresql-alternate",
  engine: "postgres",
  capabilities: ["query.execution"],
  validate() {},
  async connect() {
    return { release() {} };
  },
  async disconnect() {}
};

const mongoDriver: DatabaseDriver<
  MongoConfig,
  MongoClient,
  "mongodb",
  "mongodb"
> = {
  id: "mongodb",
  engine: "mongodb",
  capabilities: ["document.operations"],
  validate() {},
  async connect() {
    return { connect: async () => {} };
  },
  async disconnect() {}
};

const db = createDBoot({
  drivers: [postgresDriver, alternatePostgresDriver, mongoDriver],
  connections: {
    primary: {
      engine: "postgres",
      driver: "postgresql",
      config: {
        connectionString: "postgres://localhost/app"
      }
    },
    analytics: {
      engine: "postgres",
      driver: "postgresql-alternate",
      config: {
        connectionString: "postgres://localhost/analytics"
      }
    },
    documents: {
      engine: "mongodb",
      config: {
        uri: "mongodb://localhost/app"
      }
    }
  }
});

const postgresPool: Promise<PostgresPool> = db.connect("primary");
const mongoClient: Promise<MongoClient> = db.connect("documents");
const alternatePool: Promise<AlternatePostgresPool> =
  db.connect("analytics");

const currentPool: PostgresPool = db.getNativeConnection("primary");
const currentMongo: MongoClient = db.getNativeConnection("documents");
const currentAlternatePool: AlternatePostgresPool =
  db.getNativeConnection("analytics");

// @ts-expect-error Unknown connection names must be rejected.
db.connect("unknown");

// @ts-expect-error PostgreSQL connection must return PostgresPool.
const invalidPool: Promise<MongoClient> = db.connect("primary");

// @ts-expect-error MongoDB connection must return MongoClient.
const invalidMongo: Promise<PostgresPool> = db.connect("documents");

// @ts-expect-error Invalid connection names must be rejected.
db.disconnect("unknown");

createDBoot({
  drivers: [postgresDriver],
  connections: {
    broken: {
      engine: "postgres",
      config: {
        // @ts-expect-error PostgreSQL config requires connectionString.
        uri: "postgres://localhost/app"
      }
    }
  }
});

createDBoot({
  drivers: [postgresDriver, alternatePostgresDriver],
  connections: {
    // @ts-expect-error Ambiguous engines require explicit driver selection.
    ambiguous: {
      engine: "postgres",
      config: { connectionString: "postgres://localhost/app" }
    }
  }
});

void [
  postgresPool,
  mongoClient,
  alternatePool,
  currentPool,
  currentMongo,
  currentAlternatePool,
  invalidPool,
  invalidMongo
];
