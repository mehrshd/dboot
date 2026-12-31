import assert from "node:assert/strict";
import test from "node:test";

import { DBootError } from "@dboot/core";
import { createMySQLDriver } from "../src/index.ts";

const driver = createMySQLDriver();

test("exposes the expected driver identity", () => {
  assert.equal(driver.id, "mysql");
  assert.equal(driver.engine, "mysql");
});

test("declares required SQL capabilities", () => {
  assert.ok(driver.capabilities.includes("query.execution"));
  assert.ok(driver.capabilities.includes("query.parameterized"));
});

test("accepts a MySQL connection URI", () => {
  assert.doesNotThrow(() => {
    driver.validate("mysql://localhost:3306/example");
  });
});

test("accepts structured connection configuration", () => {
  assert.doesNotThrow(() => {
    driver.validate({
      host: "localhost",
      port: 3306,
      user: "app",
      password: "secret",
      database: "example"
    });
  });
});

test("accepts native Pool options", () => {
  assert.doesNotThrow(() => {
    driver.validate({
      host: "localhost",
      port: 3306,
      connectionLimit: 10,
      maxIdle: 5,
      idleTimeout: 10000,
      queueLimit: 20,
      waitForConnections: true,
      resetOnRelease: true
    });
  });
});

test("accepts socket-based configuration", () => {
  assert.doesNotThrow(() => {
    driver.validate({
      socketPath: "/var/run/mysqld/mysqld.sock",
      user: "app",
      database: "example"
    });
  });
});

test("rejects an unsupported URI protocol", () => {
  assert.throws(
    () => driver.validate("postgresql://localhost/example"),
    DBootError
  );
});

test("rejects an empty URI", () => {
  assert.throws(
    () => driver.validate(""),
    DBootError
  );
});

test("rejects an invalid port", () => {
  assert.throws(
    () => driver.validate({ port: 70000 }),
    DBootError
  );
});

test("rejects an invalid connection limit", () => {
  assert.throws(
    () => driver.validate({ connectionLimit: 0 }),
    DBootError
  );
});

test("rejects a negative queue limit", () => {
  assert.throws(
    () => driver.validate({ queueLimit: -1 }),
    DBootError
  );
});

test("does not expose sensitive configuration in validation errors", () => {
  const secret = "postgresql://admin:secret@localhost/example";
  let message = "";

  try {
    driver.validate(secret);
  } catch (error) {
    assert.ok(error instanceof DBootError);
    message = error.message;
  }

  assert.ok(message.length > 0);
  assert.ok(!message.includes(secret));
  assert.ok(!message.includes("secret"));
});

test("integrates with DBoot without opening a physical connection during initialization", async () => {
  const { createDBoot } = await import("@dboot/core");

  const db = createDBoot({
    drivers: [driver],
    connections: {
      main: {
        engine: "mysql",
        config: {
          host: "127.0.0.1",
          port: 3306,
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

test("releases the acquired connection after a successful connection", async () => {
  const { createMySQLDriverWithPoolFactory } =
    await import("../src/internal/driver.ts");

  let released = false;
  let ended = false;

  const fakePool = {
    async getConnection() {
      return {
        release() {
          released = true;
        }
      };
    },
    async end() {
      ended = true;
    }
  };

  const testDriver = createMySQLDriverWithPoolFactory(
    () => fakePool as never
  );

  const pool = await testDriver.connect({ host: "localhost" });

  assert.equal(pool, fakePool);
  assert.equal(released, true);
  assert.equal(ended, false);
});

test("closes the pool when the initial connection fails", async () => {
  const { createMySQLDriverWithPoolFactory } =
    await import("../src/internal/driver.ts");

  const connectionError = new Error("connection failed");
  let ended = false;

  const fakePool = {
    async getConnection() {
      throw connectionError;
    },
    async end() {
      ended = true;
    }
  };

  const testDriver = createMySQLDriverWithPoolFactory(
    () => fakePool as never
  );

  await assert.rejects(
    () => testDriver.connect({ host: "localhost" }),
    (error: unknown) => error === connectionError
  );

  assert.equal(ended, true);
});

test("disconnect closes the native pool", async () => {
  const { createMySQLDriverWithPoolFactory } =
    await import("../src/internal/driver.ts");

  let ended = false;

  const fakePool = {
    async getConnection() {
      return { release() {} };
    },
    async end() {
      ended = true;
    }
  };

  const testDriver = createMySQLDriverWithPoolFactory(
    () => fakePool as never
  );

  await testDriver.disconnect(fakePool as never);

  assert.equal(ended, true);
});
