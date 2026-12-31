import { MongoClient } from "mongodb";
import type { MongoClientOptions } from "mongodb";
import { DBootError } from "@dboot/core";
import type { DatabaseDriver } from "@dboot/core";

export interface MongoDBConfig {
  uri: string;
  options?: MongoClientOptions;
}

type ClientFactory = (
  uri: string,
  options?: MongoClientOptions
) => MongoClient;

function invalidConfiguration(): never {
  throw new DBootError({
    code: "MONGODB_CONFIGURATION_INVALID",
    category: "configuration",
    message: "MongoDB connection configuration is invalid."
  });
}

function validateConfig(config: MongoDBConfig): void {
  if (
    !config ||
    typeof config !== "object" ||
    Array.isArray(config) ||
    typeof config.uri !== "string" ||
    !config.uri.trim()
  ) {
    invalidConfiguration();
  }

  if (
    config.options !== undefined &&
    (
      !config.options ||
      typeof config.options !== "object" ||
      Array.isArray(config.options)
    )
  ) {
    invalidConfiguration();
  }

  if (
    config.options?.maxPoolSize !== undefined &&
    config.options.minPoolSize !== undefined &&
    config.options.minPoolSize > config.options.maxPoolSize
  ) {
    invalidConfiguration();
  }

  try {
    new MongoClient(config.uri, config.options);
  } catch {
    invalidConfiguration();
  }
}

export function createMongoDBDriverWithClientFactory(
  createClient: ClientFactory
): DatabaseDriver<
  MongoDBConfig,
  MongoClient,
  "mongodb",
  "mongodb"
> {
  return {
    id: "mongodb",
    engine: "mongodb",

    capabilities: [
      "document.operations",
      "session.native"
    ],

    validate(config) {
      validateConfig(config);
    },

    async connect(config) {
      const client = createClient(config.uri, config.options);

      try {
        await client.connect();
        return client;
      } catch (error) {
        try {
          await client.close();
        } catch {
          // Preserve the original connection error.
        }

        throw error;
      }
    },

    async disconnect(client) {
      await client.close();
    }
  };
}

export function createMongoDBDriver() {
  return createMongoDBDriverWithClientFactory(
    (uri, options) => new MongoClient(uri, options)
  );
}
