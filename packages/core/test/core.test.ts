import test from "node:test";
import assert from "node:assert/strict";
import { cloneConfig } from "../src/registry.ts";
import { createDBoot, DBootError } from "../src/index.ts";
import type { DatabaseDriver } from "../src/index.ts";

type TestNative = { id: string };
type TestConfig = { url: string };

function createDriver(options: {
  validate?: (config: TestConfig) => void | Promise<void>;
  connect?: (config: TestConfig) => Promise<TestNative>;
  disconnect?: (native: TestNative) => Promise<void>;
} = {}) {
  let validateCount = 0;
  let connectCount = 0;
  let disconnectCount = 0;

  const driver: DatabaseDriver<TestConfig, TestNative, "test-db", "test-driver"> = {
    id: "test-driver",
    engine: "test-db",
    capabilities: [],

    async validate(config) {
      validateCount++;
      await options.validate?.(config);
    },

    async connect(config) {
      connectCount++;

      return options.connect
        ? options.connect(config)
        : { id: config.url };
    },

    async disconnect(native) {
      disconnectCount++;
      await options.disconnect?.(native);
    }
  };

  return {
    driver,
    get validateCount() { return validateCount; },
    get connectCount() { return connectCount; },
    get disconnectCount() { return disconnectCount; }
  };
}

function createInstance(
  drivers: readonly DatabaseDriver<any, any, string, string>[],
  connections: Record<string, any> = {}
) {
  return createDBoot({
    drivers,
    connections,
    logging: { enabled: false }
  });
}

const mainConnection = (url = "test://localhost") => ({
  engine: "test-db",
  config: { url }
});

test("starts in created state", () => {
  const mock = createDriver();
  const instance = createInstance([mock.driver], {
    main: mainConnection()
  });

  assert.equal(instance.state, "created");
  assert.equal(instance.getConnection("main").state, "registered");
});

test("rejects connection operations before initialization", async () => {
  const mock = createDriver();
  const instance = createInstance([mock.driver], {
    main: mainConnection()
  });

  await assert.rejects(instance.connect("main"), DBootError);
});

test("initializes without opening physical connections", async () => {
  const mock = createDriver();
  const instance = createInstance([mock.driver], {
    main: mainConnection()
  });

  await instance.initialize();

  assert.equal(instance.state, "ready");
  assert.equal(mock.connectCount, 0);
  assert.equal(instance.getConnection("main").state, "registered");
});

test("validates every connection before becoming ready", async () => {
  const first = createDriver();
  const second = createDriver();

  const secondDriver: DatabaseDriver<TestConfig, TestNative, "test-db", "second-driver"> = {
    ...second.driver,
    id: "second-driver"
  };

  const instance = createInstance(
    [first.driver, secondDriver],
    {
      main: {
        ...mainConnection(),
        driver: "test-driver"
      },
      analytics: {
        engine: "test-db",
        driver: "second-driver",
        config: { url: "test://analytics" }
      }
    }
  );

  await instance.initialize();

  assert.equal(first.validateCount, 1);
  assert.equal(second.validateCount, 1);
  assert.equal(first.connectCount, 0);
  assert.equal(second.connectCount, 0);
  assert.equal(instance.state, "ready");

  await instance.shutdown();
});

test("validates connection definitions in deterministic order", async () => {
  const order: string[] = [];

  const first = createDriver({
    validate: () => { order.push("first"); }
  });

  const second = createDriver({
    validate: () => { order.push("second"); }
  });

  const secondDriver = {
    ...second.driver,
    id: "second-driver"
  };

  const instance = createInstance(
    [first.driver, secondDriver],
    {
      first: {
        engine: "test-db",
        driver: first.driver.id,
        config: { url: "test://first" }
      },
      second: {
        engine: "test-db",
        driver: secondDriver.id,
        config: { url: "test://second" }
      }
    }
  );

  await instance.initialize();

  assert.deepEqual(order, ["first", "second"]);
  assert.equal(instance.state, "ready");

  await instance.shutdown();
});

test("stops validation after the first failure", async () => {
  let secondValidationCount = 0;

  const first = createDriver({
    validate: () => {
      throw new Error("Invalid first configuration");
    }
  });

  const second = createDriver({
    validate: () => {
      secondValidationCount++;
    }
  });

  const secondDriver = {
    ...second.driver,
    id: "second-driver"
  };

  const instance = createInstance(
    [first.driver, secondDriver],
    {
      first: {
        engine: "test-db",
        driver: first.driver.id,
        config: { url: "test://first" }
      },
      second: {
        engine: "test-db",
        driver: secondDriver.id,
        config: { url: "test://second" }
      }
    }
  );

  await assert.rejects(instance.initialize(), (error: unknown) => {
    assert.ok(error instanceof DBootError);
    assert.equal(error.code, "CONNECTION_CONFIGURATION_INVALID");
    assert.equal(error.connectionName, "first");
    return true;
  });

  assert.equal(instance.state, "failed");
  assert.equal(secondValidationCount, 0);
  assert.equal(first.connectCount, 0);
  assert.equal(second.connectCount, 0);
});

test("fails initialization when driver validation rejects", async () => {
  const mock = createDriver({
    validate: async () => {
      throw new Error("Invalid test configuration");
    }
  });

  const instance = createInstance([mock.driver], {
    main: mainConnection()
  });

  await assert.rejects(instance.initialize(), (error: unknown) => {
    assert.ok(error instanceof DBootError);
    assert.equal(error.code, "CONNECTION_CONFIGURATION_INVALID");
    assert.equal(error.category, "configuration");
    assert.equal(error.connectionName, "main");
    return true;
  });

  assert.equal(instance.state, "failed");
  assert.equal(mock.connectCount, 0);
});

test("passes an isolated configuration to driver validation", async () => {
  let validatedUrl: string | undefined;

  const mock = createDriver({
    validate: (config) => {
      validatedUrl = config.url;
      config.url = "test://mutated";
    }
  });

  const instance = createInstance([mock.driver], {
    main: mainConnection()
  });

  await instance.initialize();

  assert.equal(validatedUrl, "test://localhost");

  await instance.connect("main");

  assert.equal(
    instance.getNativeConnection("main").id,
    "test://localhost"
  );

  await instance.shutdown();
});

test("rejects empty connection names", () => {
  const mock = createDriver();

  assert.throws(
    () => createInstance([mock.driver], {
      "": mainConnection()
    }),
    DBootError
  );
});

test("rejects duplicate driver identifiers", () => {
  const first = createDriver().driver;
  const second = createDriver().driver;

  assert.throws(
    () => createInstance([first, second], {
      main: mainConnection()
    }),
    (error: unknown) =>
      error instanceof DBootError &&
      error.code === "DRIVER_DUPLICATE"
  );
});

test("rejects ambiguous driver resolution", () => {
  const first = createDriver().driver;
  const second = {
    ...createDriver().driver,
    id: "another-driver"
  };

  assert.throws(
    () => createInstance([first, second], {
      main: mainConnection()
    }),
    DBootError
  );
});

test("reuses an in-progress connection attempt", async () => {
  let resolveConnection!: (value: TestNative) => void;

  const mock = createDriver({
    connect: () => new Promise((resolve) => {
      resolveConnection = resolve;
    })
  });

  const instance = createInstance([mock.driver], {
    main: mainConnection()
  });

  await instance.initialize();

  const first = instance.connect("main");
  const second = instance.connect("main");

  assert.equal(mock.connectCount, 1);

  resolveConnection({ id: "native-connection" });

  const [firstResult, secondResult] = await Promise.all([first, second]);

  assert.equal(firstResult, secondResult);
  assert.equal(instance.getConnection("main").state, "connected");
});

test("disconnect releases resources but keeps the connection definition", async () => {
  const mock = createDriver();
  const instance = createInstance([mock.driver], {
    main: mainConnection()
  });

  await instance.initialize();
  await instance.connect("main");
  await instance.disconnect("main");

  assert.equal(instance.getConnection("main").state, "disconnected");
  assert.equal(instance.hasConnection("main"), true);
  assert.equal(mock.disconnectCount, 1);

  await instance.connect("main");

  assert.equal(mock.connectCount, 2);

  await instance.shutdown();
});

test("preserves resources after a failed disconnect and allows retry", async () => {
  let shouldFail = true;

  const mock = createDriver({
    disconnect: async () => {
      if (shouldFail) throw new Error("Temporary disconnect failure");
    }
  });

  const instance = createInstance([mock.driver], {
    main: mainConnection()
  });

  await instance.initialize();
  await instance.connect("main");

  await assert.rejects(instance.disconnect("main"), DBootError);
  assert.equal(instance.getConnection("main").state, "failed");

  shouldFail = false;
  await instance.shutdown();

  assert.equal(instance.state, "disposed");
  assert.equal(mock.disconnectCount, 2);
});

test("shutdown attempts to release every connection", async () => {
  let shouldFail = true;

  const first = createDriver({
    disconnect: async () => {
      if (shouldFail) throw new Error("First connection failed");
    }
  });

  const second = createDriver();
  const secondDriver = {
    ...second.driver,
    id: "second-test-driver"
  };

  const instance = createInstance(
    [first.driver, secondDriver],
    {
      first: {
        engine: "test-db",
        driver: first.driver.id,
        config: { url: "test://first" }
      },
      second: {
        engine: "test-db",
        driver: secondDriver.id,
        config: { url: "test://second" }
      }
    }
  );

  await instance.initialize();
  await Promise.all([instance.connect("first"), instance.connect("second")]);

  await assert.rejects(instance.shutdown(), DBootError);

  assert.equal(first.disconnectCount, 1);
  assert.equal(second.disconnectCount, 1);
  assert.equal(instance.state, "failed");

  shouldFail = false;
  await instance.shutdown();

  assert.equal(first.disconnectCount, 2);
  assert.equal(second.disconnectCount, 1);
  assert.equal(instance.state, "disposed");
});

test("disconnect waits for an in-progress connection", async () => {
  let resolveConnection!: (value: TestNative) => void;

  const mock = createDriver({
    connect: () => new Promise((resolve) => {
      resolveConnection = resolve;
    })
  });

  const instance = createInstance([mock.driver], {
    main: mainConnection()
  });

  await instance.initialize();

  const connecting = instance.connect("main");
  const disconnecting = instance.disconnect("main");

  resolveConnection({ id: "native-connection" });

  await Promise.all([connecting, disconnecting]);

  assert.equal(mock.connectCount, 1);
  assert.equal(mock.disconnectCount, 1);
  assert.equal(instance.getConnection("main").state, "disconnected");
});

test("shutdown waits for in-progress connections before disposal", async () => {
  let resolveConnection!: (value: TestNative) => void;

  const mock = createDriver({
    connect: () => new Promise((resolve) => {
      resolveConnection = resolve;
    })
  });

  const instance = createInstance([mock.driver], {
    main: mainConnection()
  });

  await instance.initialize();

  const connecting = instance.connect("main");
  const shuttingDown = instance.shutdown();

  resolveConnection({ id: "native-connection" });

  await Promise.all([connecting, shuttingDown]);

  assert.equal(mock.disconnectCount, 1);
  assert.equal(instance.state, "disposed");
});

test("deduplicates concurrent disconnect requests", async () => {
  let releaseDisconnect!: () => void;

  const mock = createDriver({
    disconnect: () => new Promise<void>((resolve) => {
      releaseDisconnect = resolve;
    })
  });

  const instance = createInstance([mock.driver], {
    main: mainConnection()
  });

  await instance.initialize();
  await instance.connect("main");

  const first = instance.disconnect("main");
  const second = instance.disconnect("main");

  assert.equal(mock.disconnectCount, 1);

  releaseDisconnect();
  await Promise.all([first, second]);

  assert.equal(mock.disconnectCount, 1);
  assert.equal(instance.getConnection("main").state, "disconnected");
});

test("shutdown waits for an in-progress disconnect", async () => {
  let releaseDisconnect!: () => void;

  const mock = createDriver({
    disconnect: () => new Promise<void>((resolve) => {
      releaseDisconnect = resolve;
    })
  });

  const instance = createInstance([mock.driver], {
    main: mainConnection()
  });

  await instance.initialize();
  await instance.connect("main");

  const disconnecting = instance.disconnect("main");
  const shuttingDown = instance.shutdown();

  releaseDisconnect();
  await Promise.all([disconnecting, shuttingDown]);

  assert.equal(mock.disconnectCount, 1);
  assert.equal(instance.state, "disposed");
});

test("retries a failed connection without leaving stale state", async () => {
  let shouldFail = true;

  const mock = createDriver({
    connect: async () => {
      if (shouldFail) throw new Error("Temporary connection failure");
      return { id: "recovered-connection" };
    }
  });

  const instance = createInstance([mock.driver], {
    main: mainConnection()
  });

  await instance.initialize();

  await assert.rejects(instance.connect("main"), DBootError);
  assert.equal(instance.getConnection("main").state, "failed");

  shouldFail = false;

  const native = await instance.connect("main");

  assert.equal(native.id, "recovered-connection");
  assert.equal(instance.getConnection("main").state, "connected");
  assert.equal(mock.connectCount, 2);

  await instance.shutdown();
});

test("isolates registered configuration from caller mutations", async () => {
  const mock = createDriver();
  const config = { url: "test://original" };

  const instance = createInstance([mock.driver], {
    main: { engine: "test-db", config }
  });

  config.url = "test://mutated";

  await instance.initialize();
  await instance.connect("main");

  assert.equal(instance.getNativeConnection("main").id, "test://original");

  await instance.shutdown();
});

test("does not expose connection configuration through registry information", async () => {
  const mock = createDriver();

  const instance = createInstance([mock.driver], {
    main: {
      engine: "test-db",
      config: {
        url: "postgres://user:secret@localhost/database",
        password: "secret-value"
      }
    }
  });

  await instance.initialize();

  const info = instance.getConnection("main");

  assert.deepEqual(Object.keys(info).sort(), [
    "driver",
    "engine",
    "name",
    "state"
  ]);

  assert.equal(JSON.stringify(instance.getConnections()).includes("secret-value"), false);
  assert.equal(JSON.stringify(instance.getConnections()).includes("postgres://"), false);

  await instance.shutdown();
});

test("driver mutations do not affect stored configuration", async () => {
  const receivedUrls: string[] = [];

  const driver: DatabaseDriver<TestConfig, TestNative, "test-db", "mutation-driver"> = {
    id: "mutation-driver",
    engine: "test-db",
    capabilities: [],

    async validate() {},

    async connect(config) {
      receivedUrls.push(config.url);
      config.url = "test://mutated-by-driver";
      return { id: config.url };
    },

    async disconnect() {}
  };

  const instance = createInstance([driver], {
    main: mainConnection("test://original")
  });

  await instance.initialize();
  await instance.connect("main");
  await instance.disconnect("main");
  await instance.connect("main");

  assert.deepEqual(receivedUrls, [
    "test://original",
    "test://original"
  ]);

  await instance.shutdown();
});
test("preserves circular and shared references", () => {
  const shared = { value: 42 };

  const original: {
    first: typeof shared;
    second: typeof shared;
    self?: unknown;
  } = {
    first: shared,
    second: shared
  };

  original.self = original;

  const cloned = cloneConfig(original);

  assert.notEqual(cloned, original);
  assert.notEqual(cloned.first, shared);
  assert.equal(cloned.first, cloned.second);
  assert.equal(cloned.self, cloned);

  cloned.first.value = 100;

  assert.equal(original.first.value, 42);
});

test("clones maps and sets with shared references", () => {
  const shared = { value: 10 };

  const original = {
    map: new Map([["shared", shared]]),
    set: new Set([shared])
  };

  const cloned = cloneConfig(original);
  const mapValue = cloned.map.get("shared");
  const setValue = [...cloned.set][0];

  assert.notEqual(cloned.map, original.map);
  assert.notEqual(cloned.set, original.set);
  assert.equal(mapValue, setValue);
  assert.notEqual(mapValue, shared);
});

test("preserves date and regexp values", () => {
  const date = new Date("2026-01-01T00:00:00.000Z");
  const regexp = /dboot/gi;

  regexp.lastIndex = 3;

  const original = { date, regexp };
  const cloned = cloneConfig(original);

  assert.notEqual(cloned.date, date);
  assert.equal(cloned.date.getTime(), date.getTime());

  assert.notEqual(cloned.regexp, regexp);
  assert.equal(cloned.regexp.source, regexp.source);
  assert.equal(cloned.regexp.flags, regexp.flags);
  assert.equal(cloned.regexp.lastIndex, 3);
});

test("preserves shared buffers across typed array views", () => {
  const buffer = new ArrayBuffer(16);

  const first = new Uint8Array(buffer, 0, 8);
  const second = new Uint16Array(buffer, 4, 4);

  const original = { first, second };
  const cloned = cloneConfig(original);

  assert.notEqual(cloned.first.buffer, buffer);
  assert.equal(cloned.first.buffer, cloned.second.buffer);

  cloned.first[2] = 99;

  assert.equal(new Uint8Array(buffer)[2], 0);
  assert.equal(cloned.first[2], 99);
});

test("preserves property descriptors, accessors and symbol keys", () => {
  const secretKey = Symbol("driver-option");
  let getterCalls = 0;

  const original = Object.defineProperties({}, {
    hidden: {
      value: { enabled: true },
      enumerable: false,
      writable: false,
      configurable: false
    },
    computed: {
      get() {
        getterCalls++;
        return this.hidden.enabled;
      },
      enumerable: true,
      configurable: true
    }
  });

  Object.defineProperty(original, secretKey, {
    value: { mode: "native" },
    enumerable: false,
    writable: true,
    configurable: true
  });

  const cloned = cloneConfig(original);

  assert.equal(getterCalls, 0);

  const hidden = Object.getOwnPropertyDescriptor(cloned, "hidden");
  const symbolValue = cloned[secretKey];

  assert.equal(hidden?.enumerable, false);
  assert.equal(hidden?.writable, false);
  assert.equal(hidden?.configurable, false);
  assert.notEqual(hidden?.value, original.hidden);

  assert.equal(Object.getOwnPropertyDescriptor(cloned, "computed")?.get,
    Object.getOwnPropertyDescriptor(original, "computed")?.get);

  assert.equal(symbolValue.mode, "native");
  assert.notEqual(symbolValue, original[secretKey]);

  assert.equal(cloned.computed, true);
  assert.equal(getterCalls, 1);
});

test("clones data views without losing offsets or shared buffers", () => {
  const buffer = new ArrayBuffer(32);
  const bytes = new Uint8Array(buffer);
  bytes[8] = 42;

  const view = new DataView(buffer, 8, 16);
  const original = { buffer, view };
  const cloned = cloneConfig(original);

  assert.notEqual(cloned.buffer, buffer);
  assert.notEqual(cloned.view, view);
  assert.equal(cloned.view.buffer, cloned.buffer);
  assert.equal(cloned.view.byteOffset, 8);
  assert.equal(cloned.view.byteLength, 16);
  assert.equal(cloned.view.getUint8(0), 42);

  cloned.view.setUint8(0, 99);

  assert.equal(view.getUint8(0), 42);
});

test("clones bigint typed arrays", () => {
  const original = new BigInt64Array([10n, 20n]);
  const cloned = cloneConfig(original);

  assert.notEqual(cloned, original);
  assert.deepEqual([...cloned], [10n, 20n]);

  cloned[0] = 99n;

  assert.equal(original[0], 10n);
});

test("rejects native connection access during shutdown", async () => {
  const mock = createDriver();
  const instance = createInstance([mock.driver], {
    main: mainConnection()
  });

  await instance.initialize();
  await instance.connect("main");

  const shuttingDown = instance.shutdown();

  assert.throws(
    () => instance.getNativeConnection("main"),
    (error: unknown) =>
      error instanceof DBootError &&
      error.code === "INSTANCE_NOT_READY"
  );

  await shuttingDown;

  assert.equal(instance.state, "disposed");
});


test("rejects whitespace-only driver identifiers", () => {
  const mock = createDriver();

  assert.throws(
    () => createInstance([{ ...mock.driver, id: "   " }]),
    DBootError
  );

  assert.throws(
    () => createInstance([{ ...mock.driver, engine: "   " }]),
    DBootError
  );
});

test("rejects an explicitly empty driver identifier", () => {
  const mock = createDriver();

  assert.throws(
    () => createInstance([mock.driver], {
      main: {
        ...mainConnection(),
        driver: ""
      }
    }),
    DBootError
  );
});
