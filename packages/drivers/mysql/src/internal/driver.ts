import { createPool } from "mysql2/promise";
import type { PoolOptions } from "mysql2";
import type { Pool } from "mysql2/promise";
import { DBootError } from "@dboot/core";
import type { DatabaseDriver } from "@dboot/core";

export type MySQLConfig = PoolOptions | string;

type PoolFactory = (config: MySQLConfig) => Pool;

function invalidConfiguration(): never {
  throw new DBootError({
    code: "MYSQL_CONFIGURATION_INVALID",
    category: "configuration",
    message: "MySQL connection configuration is invalid."
  });
}

function validateConfig(config: MySQLConfig): void {
  if (typeof config === "string") {
    try {
      const url = new URL(config);

      if (
        url.protocol !== "mysql:" &&
        url.protocol !== "mysql2:"
      ) {
        invalidConfiguration();
      }

      if (!url.hostname) {
        invalidConfiguration();
      }

      if (
        url.port &&
        (
          !Number.isInteger(Number(url.port)) ||
          Number(url.port) < 1 ||
          Number(url.port) > 65535
        )
      ) {
        invalidConfiguration();
      }
    } catch {
      invalidConfiguration();
    }

    return;
  }

  if (
    !config ||
    typeof config !== "object" ||
    Array.isArray(config)
  ) {
    invalidConfiguration();
  }

  for (const value of [
    config.host,
    config.user,
    config.password,
    config.database,
    config.socketPath,
    config.charset
  ]) {
    if (value !== undefined && typeof value !== "string") {
      invalidConfiguration();
    }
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

  if (
    config.connectionLimit !== undefined &&
    (
      !Number.isInteger(config.connectionLimit) ||
      config.connectionLimit < 1
    )
  ) {
    invalidConfiguration();
  }

  if (
    config.maxIdle !== undefined &&
    (
      !Number.isInteger(config.maxIdle) ||
      config.maxIdle < 0
    )
  ) {
    invalidConfiguration();
  }

  if (
    config.idleTimeout !== undefined &&
    (
      !Number.isFinite(config.idleTimeout) ||
      config.idleTimeout < 0
    )
  ) {
    invalidConfiguration();
  }

  if (
    config.queueLimit !== undefined &&
    (
      !Number.isInteger(config.queueLimit) ||
      config.queueLimit < 0
    )
  ) {
    invalidConfiguration();
  }

  if (
    config.connectTimeout !== undefined &&
    (
      !Number.isFinite(config.connectTimeout) ||
      config.connectTimeout < 0
    )
  ) {
    invalidConfiguration();
  }

  for (const value of [
    config.waitForConnections,
    config.resetOnRelease,
    config.decimalNumbers,
    config.stringifyObjects,
    config.noBackslashEscapes,
    config.insecureAuth
  ]) {
    if (value !== undefined && typeof value !== "boolean") {
      invalidConfiguration();
    }
  }
}

const createPoolFromUri = createPool as unknown as (
  uri: string
) => Pool;

function createNativePool(config: MySQLConfig): Pool {
  return typeof config === "string"
    ? createPoolFromUri(config)
    : createPool(config);
}

export function createMySQLDriverWithPoolFactory(
  createPool: PoolFactory
): DatabaseDriver<
  MySQLConfig,
  Pool,
  "mysql",
  "mysql"
> {
  return {
    id: "mysql",
    engine: "mysql",

    capabilities: [
      "query.execution",
      "query.parameterized",
      "connection.pooling",
      "transaction.basic"
    ],

    validate(config) {
      validateConfig(config);
    },

    async connect(config) {
      const pool = createPool(config);

      try {
        const connection = await pool.getConnection();
        connection.release();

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

export function createMySQLDriver() {
  return createMySQLDriverWithPoolFactory(createNativePool);
}
