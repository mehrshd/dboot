import assert from "node:assert/strict";
import test from "node:test";

import { DBootError } from "@dboot/core";
import { createMongoDBDriver } from "../src/index.ts";

const driver = createMongoDBDriver();

test("exposes the expected driver identity", () => {
  assert.equal(driver.id, "mongodb");
  assert.equal(driver.engine, "mongodb");
});

test("declares native document and session capabilities", () => {
  assert.ok(driver.capabilities.includes("document.operations"));
  assert.ok(driver.capabilities.includes("session.native"));
  assert.ok(!driver.capabilities.includes("transaction.basic"));
});

test("accepts a MongoDB connection URI", () => {
  assert.doesNotThrow(() => {
    driver.validate({
      uri: "mongodb://localhost:27017/example"
    });
  });
});

test("accepts a MongoDB multi-host URI", () => {
  assert.doesNotThrow(() => {
    driver.validate({
      uri: "mongodb://host1:27017,host2:27017/example"
    });
  });
});

test("accepts a MongoDB SRV URI", () => {
  assert.doesNotThrow(() => {
    driver.validate({
      uri: "mongodb+srv://cluster.example.com/example"
    });
  });
});

test("accepts native MongoClient options", () => {
  assert.doesNotThrow(() => {
    driver.validate({
      uri: "mongodb://localhost:27017/example",
      options: {
        maxPoolSize: 20,
        minPoolSize: 2,
        maxConnecting: 5,
        serverSelectionTimeoutMS: 5000,
        retryReads: true,
        retryWrites: true
      }
    });
  });
});

test("rejects an empty URI", () => {
  assert.throws(
    () => driver.validate({ uri: "" }),
    DBootError
  );
});

test("rejects an unsupported URI protocol", () => {
  assert.throws(
    () => driver.validate({
      uri: "postgresql://localhost/example"
    }),
    DBootError
  );
});

test("rejects an invalid SRV URI with a port", () => {
  assert.throws(
    () => driver.validate({
      uri: "mongodb+srv://cluster.example.com:27017/example"
    }),
    DBootError
  );
});

test("rejects an invalid pool size", () => {
  assert.throws(
    () => driver.validate({
      uri: "mongodb://localhost/example",
      options: { maxPoolSize: -1 }
    }),
    DBootError
  );
});

test("rejects an invalid pool size range", () => {
  assert.throws(
    () => driver.validate({
      uri: "mongodb://localhost/example",
      options: {
        minPoolSize: 10,
        maxPoolSize: 5
      }
    }),
    DBootError
  );
});

test("does not expose credentials in validation errors", () => {
  assert.throws(
    () => driver.validate({
      uri: "mongodb://admin:secret@localhost/example",
      options: { maxPoolSize: -1 }
    }),
    (error) => {
      assert.ok(error instanceof DBootError);
      assert.ok(!error.message.includes("secret"));
      assert.ok(!error.message.includes("admin"));
      return true;
    }
  );
});

test("integrates with DBoot without opening a physical connection during initialization", async () => {
  const { createDBoot } = await import("@dboot/core");

  const db = createDBoot({
    drivers: [driver],
    connections: {
      main: {
        engine: "mongodb",
        config: {
          uri: "mongodb://127.0.0.1:27017/example"
        }
      }
    }
  });

  await db.initialize();

  assert.equal(db.state, "ready");
  assert.equal(db.getConnection("main").state, "registered");

  await db.shutdown();
});

test("returns the connected native client", async () => {
  const { createMongoDBDriverWithClientFactory } =
    await import("../src/internal/driver.ts");

  let connected = false;
  let closed = false;

  const fakeClient = {
    async connect() {
      connected = true;
      return this;
    },
    async close() {
      closed = true;
    }
  };

  const testDriver = createMongoDBDriverWithClientFactory(
    () => fakeClient as never
  );

  const client = await testDriver.connect({
    uri: "mongodb://localhost/example"
  });

  assert.equal(client, fakeClient);
  assert.equal(connected, true);
  assert.equal(closed, false);
});

test("closes the client when the initial connection fails", async () => {
  const { createMongoDBDriverWithClientFactory } =
    await import("../src/internal/driver.ts");

  const connectionError = new Error("connection failed");
  let closed = false;

  const fakeClient = {
    async connect() {
      throw connectionError;
    },
    async close() {
      closed = true;
    }
  };

  const testDriver = createMongoDBDriverWithClientFactory(
    () => fakeClient as never
  );

  await assert.rejects(
    () => testDriver.connect({
      uri: "mongodb://localhost/example"
    }),
    (error: unknown) => error === connectionError
  );

  assert.equal(closed, true);
});

test("disconnect closes the native client", async () => {
  const { createMongoDBDriverWithClientFactory } =
    await import("../src/internal/driver.ts");

  let closed = false;

  const fakeClient = {
    async connect() {
      return this;
    },
    async close() {
      closed = true;
    }
  };

  const testDriver = createMongoDBDriverWithClientFactory(
    () => fakeClient as never
  );

  await testDriver.disconnect(fakeClient as never);

  assert.equal(closed, true);
});
