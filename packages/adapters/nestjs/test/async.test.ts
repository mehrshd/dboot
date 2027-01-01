import "reflect-metadata";

import assert from "node:assert/strict";
import test from "node:test";

import { Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

import {
  DBootModule,
  DBOOT_INSTANCE
} from "../dist/index.js";

import type {
  DBootNestOptions
} from "../dist/index.js";

const CONFIG_TOKEN = Symbol("TEST_CONFIG");

const events: string[] = [];

const options: DBootNestOptions = {
  drivers: [
    {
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
    }
  ],
  connections: {
    main: {
      engine: "test",
      config: {}
    }
  }
};

class TestConfigModule {}

Module({
  providers: [
    {
      provide: CONFIG_TOKEN,
      useValue: options
    }
  ],
  exports: [CONFIG_TOKEN]
})(TestConfigModule);

test("NestJS supports asynchronous dependency injection", async () => {
  events.length = 0;

  const app = await NestFactory.createApplicationContext(
    DBootModule.forRootAsync({
      imports: [TestConfigModule],
      inject: [CONFIG_TOKEN],
      useFactory: (config: DBootNestOptions) => config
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
