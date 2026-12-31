import { Pool } from "pg";
import type { PoolConfig } from "pg";
import { DBootError } from "@dboot/core";
import type { DatabaseDriver } from "@dboot/core";

export type PostgreSQLConfig = PoolConfig;

type PoolFactory = (config: PoolConfig) => Pool;

function invalidConfiguration(): never {
  throw new DBootError({
    code: "POSTGRESQL_CONFIGURATION_INVALID",
    category: "configuration",
    message: "PostgreSQL connection configuration is invalid."
  });
}

function validateConfig(config: PostgreSQLConfig): void {
  if (
    !config ||
    typeof config !== "object" ||
    Array.isArray(config)
  ) {
    invalidConfiguration();
  }

  if (config.connectionString !== undefined) {
    if (
      typeof config.connectionString !== "string" ||
      !/^postgres(?:ql)?:\/\//i.test(config.connectionString)
    ) {
      invalidConfiguration();
    }
  }

  if (
    config.host !== undefined &&
    (typeof config.host !== "string" || !config.host.trim())
  ) {
    invalidConfiguration();
  }

  if (
    config.port !== undefined &&
    (
      !Number.isInteger(config.port) ||
      config.port < 1 ||
      config.port > 65535
    )
  ) {
    invalidConfiguration();
  }

  for (const value of [
    config.user,
    config.password,
    config.database
  ]) {
    if (value !== undefined && typeof value !== "string") {
      invalidConfiguration();
    }
  }

  if (
    config.max !== undefined &&
    (!Number.isInteger(config.max) || config.max < 1)
  ) {
    invalidConfiguration();
  }

  if (
    config.idleTimeoutMillis !== undefined &&
    config.idleTimeoutMillis !== null &&
    (
      !Number.isFinite(config.idleTimeoutMillis) ||
      config.idleTimeoutMillis < 0
    )
  ) {
    invalidConfiguration();
  }

  if (
    config.connectionTimeoutMillis !== undefined &&
    (
      !Number.isFinite(config.connectionTimeoutMillis) ||
      config.connectionTimeoutMillis < 0
    )
  ) {
    invalidConfiguration();
  }
}

async function validateConnectionString(
  config: PostgreSQLConfig,
  createPool: PoolFactory
): Promise<void> {
  if (!config.connectionString) {
    return;
  }

  let pool: Pool;

  try {
    pool = createPool({
      connectionString: config.connectionString
    });
  } catch {
    invalidConfiguration();
  }

  try {
    await pool.end();
  } catch {
    invalidConfiguration();
  }
}

export function createPostgreSQLDriverWithPoolFactory(
  createPool: PoolFactory
): DatabaseDriver<
  PostgreSQLConfig,
  Pool,
  "postgresql",
  "postgresql"
> {
  return {
    id: "postgresql",
    engine: "postgresql",

    capabilities: [
      "query.execution",
      "query.parameterized",
      "connection.pooling",
      "transaction.basic"
    ],

    async validate(config) {
      validateConfig(config);
      await validateConnectionString(config, createPool);
    },

    async connect(config) {
      const pool = createPool(config);

      try {
        const client = await pool.connect();
        client.release();

        return pool;
      } catch (error) {
        try {
          await pool.end();
        } catch {
          // Preserve the original connection error.
        }

        throw error;
      }
    },

    async disconnect(pool) {
      await pool.end();
    }
  };
}

export function createPostgreSQLDriver() {
  return createPostgreSQLDriverWithPoolFactory(
    (config) => new Pool(config)
  );
}
