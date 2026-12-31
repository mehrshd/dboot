import assert from "node:assert/strict";
import test from "node:test";

import { DBootError } from "@dboot/core";
import { createPostgreSQLDriver } from "../src/index.ts";
import type { PostgreSQLConfig } from "../src/index.ts";

const driver = createPostgreSQLDriver();

async function validate(config: PostgreSQLConfig): Promise<void> {
  await driver.validate(config);
}

test("exposes the expected driver identity", () => {
  assert.equal(driver.id, "postgresql");
  assert.equal(driver.engine, "postgresql");
});

test("declares required SQL capabilities", () => {
  assert.ok(driver.capabilities.includes("query.execution"));
  assert.ok(driver.capabilities.includes("query.parameterized"));
});

test("accepts a connection string", async () => {
  await assert.doesNotReject(() =>
    validate({ connectionString: "postgresql://localhost:5432/example" })
  );
});

test("accepts a multi-host connection string", async () => {
  await assert.doesNotReject(() =>
    validate({
      connectionString: "postgresql://host1:5432,host2:5432/example"
    })
  );
});

test("accepts structured connection configuration", async () => {
  await assert.doesNotReject(() =>
    validate({
      host: "localhost",
      port: 5432,
      user: "app",
      password: "secret",
      database: "example"
    })
  );
});

test("accepts native Pool configuration options", async () => {
  await assert.doesNotReject(() =>
    validate({
      host: "localhost",
      port: 5432,
      max: 10,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 5000,
      ssl: false
    })
  );
});

test("rejects an empty connection string", async () => {
  await assert.rejects(
    () => validate({ connectionString: "" }),
    DBootError
  );
});

test("rejects an unsupported connection protocol", async () => {
  await assert.rejects(
    () => validate({ connectionString: "mysql://localhost/example" }),
    DBootError
  );
});

test("rejects an invalid port", async () => {
  await assert.rejects(
    () => validate({ port: 70000 }),
    DBootError
  );
});

test("rejects an invalid pool size", async () => {
  await assert.rejects(
    () => validate({ max: 0 }),
    DBootError
  );
});

test("does not expose sensitive configuration in validation errors", async () => {
  await assert.rejects(
    () => validate({ connectionString: "invalid-secret-value" }),
    (error: unknown) => {
      assert.ok(error instanceof DBootError);
      assert.ok(!error.message.includes("invalid-secret-value"));
      return true;
    }
  );
});

test("accepts a null idle timeout", async () => {
  await assert.doesNotReject(() =>
    validate({ idleTimeoutMillis: null })
  );
});

test("integrates with DBoot without opening a physical connection during initialization", async () => {
  const { createDBoot } = await import("@dboot/core");

  const db = createDBoot({
    drivers: [driver],
    connections: {
      main: {
        engine: "postgresql",
        config: {
          host: "127.0.0.1",
          port: 5432,
          user: "app",
          database: "example"
        }
      }
    }
  });

  await db.initialize();

  assert.equal(db.state, "ready");
  assert.equal(db.getConnection("main").state, "registered");

  await db.shutdown();
});

test("releases the acquired client after a successful connection", async () => {
  const { createPostgreSQLDriverWithPoolFactory } =
    await import("../src/internal/driver.ts");

  let released = false;
  let ended = false;

  const fakePool = {
    connect: async () => ({
      release() {
        released = true;
      }
    }),
    async end() {
      ended = true;
    }
  };

  const testDriver = createPostgreSQLDriverWithPoolFactory(
    () => fakePool as never
  );

  const pool = await testDriver.connect({ host: "localhost" });

  assert.equal(pool, fakePool);
  assert.equal(released, true);
  assert.equal(ended, false);
});

test("closes the pool when the initial connection fails", async () => {
  const { createPostgreSQLDriverWithPoolFactory } =
    await import("../src/internal/driver.ts");

  const connectionError = new Error("connection failed");
  let ended = false;

  const fakePool = {
    async connect() {
      throw connectionError;
    },
    async end() {
      ended = true;
    }
  };

  const testDriver = createPostgreSQLDriverWithPoolFactory(
    () => fakePool as never
  );

  await assert.rejects(
    () => testDriver.connect({ host: "localhost" }),
    (error: unknown) => error === connectionError
  );

  assert.equal(ended, true);
});

test("disconnect closes the native pool", async () => {
  const { createPostgreSQLDriverWithPoolFactory } =
    await import("../src/internal/driver.ts");

  let ended = false;

  const fakePool = {
    async connect() {
      return { release() {} };
    },
    async end() {
      ended = true;
    }
  };

  const testDriver = createPostgreSQLDriverWithPoolFactory(
    () => fakePool as never
  );

  await testDriver.disconnect(fakePool as never);

  assert.equal(ended, true);
});
