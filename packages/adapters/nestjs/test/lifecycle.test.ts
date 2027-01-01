import "reflect-metadata";

import assert from "node:assert/strict";
import test from "node:test";

import { NestFactory } from "@nestjs/core";

import {
  DBootModule,
  DBOOT_INSTANCE
} from "../dist/index.js";

test("NestJS initializes connections and shuts them down", async () => {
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

  const app = await NestFactory.createApplicationContext(
    DBootModule.forRoot({
      drivers: [driver],
      connections: {
        main: {
          engine: "test",
          config: {}
        }
      }
    }),
    { logger: false }
  );

  const db = app.get(DBOOT_INSTANCE);

  assert.equal(db.state, "ready");
  assert.deepEqual(events, ["validate", "connect"]);

  await app.close();

  assert.equal(db.state, "disposed");
  assert.deepEqual(events, [
    "validate",
    "connect",
    "disconnect"
  ]);
});

test("NestJS releases previous connections when a later connection fails", async () => {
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
    NestFactory.createApplicationContext(
      DBootModule.forRoot({
        drivers: [driver],
        connections: {
          first: { engine: "test", config: { name: "first" } },
          second: { engine: "test", config: { name: "second" } }
        }
      }),
      { logger: false }
    ),
    (error: Error) => error.message.includes("second")
  );

  assert.deepEqual(events, [
    "connect:first",
    "connect:second",
    "disconnect:first"
  ]);
});
