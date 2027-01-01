import assert from "node:assert/strict";
import test from "node:test";

import { createDBootExpress } from "../dist/index.js";

test("Express initializes connections and shuts them down", async () => {
  const events: string[] = [];

  const driver = {
    id: "test",
    engine: "test",
    capabilities: [],
    validate() {
      events.push("validate");
    },
    async connect() {
      events.push("connect");
      return { connected: true };
    },
    async disconnect() {
      events.push("disconnect");
    }
  };

  const instance = await createDBootExpress({
    drivers: [driver],
    connections: {
      main: {
        engine: "test",
        config: {}
      }
    }
  });

  assert.equal(instance.db.state, "ready");
  assert.deepEqual(events, ["validate", "connect"]);

  const request: Record<string, unknown> = {};
  let nextCalled = false;

  instance.middleware(request, {}, () => {
    nextCalled = true;
  });

  assert.equal(request.dboot, instance.db);
  assert.equal(nextCalled, true);

  await instance.shutdown();

  assert.equal(instance.db.state, "disposed");
  assert.deepEqual(events, [
    "validate",
    "connect",
    "disconnect"
  ]);
});

test("Express releases previous connections when a later connection fails", async () => {
  const events: string[] = [];

  const driver = {
    id: "test",
    engine: "test",
    capabilities: [],
    validate() {},
    async connect(config: { name: string }) {
      events.push(`connect:${config.name}`);
      if (config.name === "second") throw new Error("connection failure");
      return { name: config.name };
    },
    async disconnect(native: { name: string }) {
      events.push(`disconnect:${native.name}`);
    }
  };

  await assert.rejects(
    createDBootExpress({
      drivers: [driver],
      connections: {
        first: { engine: "test", config: { name: "first" } },
        second: { engine: "test", config: { name: "second" } }
      }
    }),
    (error: Error) => error.message.includes("second")
  );

  assert.deepEqual(events, [
    "connect:first",
    "connect:second",
    "disconnect:first"
  ]);
});
