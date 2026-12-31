import assert from "node:assert/strict";
import test from "node:test";

import { Logger } from "../src/logger.ts";
import { DBootError } from "../src/errors.ts";

test("logger only outputs allowlisted metadata", () => {
  const logger = new Logger({ timestamp: false });
  const messages: string[] = [];
  const originalInfo = console.info;

  console.info = (message?: unknown) => {
    messages.push(String(message));
  };

  try {
    logger.log("info", "connection.connected", {
      connection: "primary",
      driver: "postgresql",
      password: "secret-password",
      connectionString: "postgres://user:secret@localhost/db",
      cause: new Error("sensitive native error"),
      config: {
        token: "secret-token"
      }
    });
  } finally {
    console.info = originalInfo;
  }

  assert.equal(messages.length, 1);

  const output = messages[0];

  assert.ok(output.includes('"connection":"primary"'));
  assert.ok(output.includes('"driver":"postgresql"'));
  assert.ok(!output.includes("secret-password"));
  assert.ok(!output.includes("postgres://"));
  assert.ok(!output.includes("sensitive native error"));
  assert.ok(!output.includes("secret-token"));
  assert.ok(!output.includes('"config"'));
  assert.ok(!output.includes('"cause"'));
});

test("logger ignores object values in allowlisted metadata", () => {
  const logger = new Logger({ timestamp: false });
  const messages: string[] = [];
  const originalInfo = console.info;

  console.info = (message?: unknown) => {
    messages.push(String(message));
  };

  try {
    logger.log("info", "connection.connected", {
      connection: { password: "secret" },
      driver: "postgresql"
    });
  } finally {
    console.info = originalInfo;
  }

  assert.equal(messages.length, 1);
  assert.ok(!messages[0].includes("secret"));
  assert.ok(messages[0].includes('"driver":"postgresql"'));
  assert.ok(!messages[0].includes('"connection"'));
});

test("DBootError preserves native causes without serializing them", () => {
  const nativeCause = new Error("native secret");
  const error = new DBootError({
    code: "CONNECTION_FAILED",
    category: "connection",
    message: "Connection failed.",
    connectionName: "primary",
    cause: nativeCause
  });

  assert.equal(error.cause, nativeCause);
  assert.equal(JSON.stringify(error).includes("native secret"), false);
  assert.equal(error.message, "Connection failed.");
});


test("rejects invalid logger configuration", () => {
  assert.throws(
    () => new Logger({ enabled: "yes" as never }),
    (error: unknown) =>
      error instanceof DBootError &&
      error.code === "LOGGING_CONFIGURATION_INVALID"
  );

  assert.throws(
    () => new Logger({ level: "verbose" as never }),
    (error: unknown) =>
      error instanceof DBootError &&
      error.code === "LOGGING_CONFIGURATION_INVALID"
  );

  assert.throws(
    () => new Logger({ level: "toString" as never }),
    (error: unknown) =>
      error instanceof DBootError &&
      error.code === "LOGGING_CONFIGURATION_INVALID"
  );

  assert.throws(
    () => new Logger({ timestamp: 1 as never }),
    (error: unknown) =>
      error instanceof DBootError &&
      error.code === "LOGGING_CONFIGURATION_INVALID"
  );
  });
