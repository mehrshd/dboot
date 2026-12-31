import { DBootError } from "./errors.ts";
import type {
  ConnectionDefinition,
  ConnectionInfo,
  ConnectionState,
  AnyDatabaseDriver
} from "./types.ts";

export function cloneConfig<T>(
  value: T,
  seen = new WeakMap<object, unknown>()
): T {
  if (value === null || typeof value !== "object") {
    return value;
  }

  const cached = seen.get(value);

  if (cached !== undefined) {
    return cached as T;
  }

  if (value instanceof Date) {
    const result = new Date(value.getTime());
    seen.set(value, result);
    return result as T;
  }

  if (value instanceof RegExp) {
    const result = new RegExp(value.source, value.flags);
    result.lastIndex = value.lastIndex;
    seen.set(value, result);
    return result as T;
  }

  if (value instanceof ArrayBuffer) {
    const result = value.slice(0);
    seen.set(value, result);
    return result as T;
  }

  if (ArrayBuffer.isView(value)) {
    const buffer = cloneConfig(value.buffer, seen) as ArrayBufferLike;

    let result: object;

    if (value instanceof DataView) {
      result = new DataView(
        buffer,
        value.byteOffset,
        value.byteLength
      );
    } else {
      const typedArray = value as unknown as {
        readonly length: number;
      };

      const Constructor = value.constructor as new (
        buffer: ArrayBufferLike,
        byteOffset: number,
        length: number
      ) => object;

      result = new Constructor(
        buffer,
        value.byteOffset,
        typedArray.length
      );
    }

    seen.set(value, result);
    return result as T;
  }

  if (value instanceof Map) {
    const result = new Map();

    seen.set(value, result);

    for (const [key, entry] of value) {
      result.set(
        cloneConfig(key, seen),
        cloneConfig(entry, seen)
      );
    }

    return result as T;
  }

  if (value instanceof Set) {
    const result = new Set();

    seen.set(value, result);

    for (const entry of value) {
      result.add(cloneConfig(entry, seen));
    }

    return result as T;
  }

  const prototype = Object.getPrototypeOf(value);

  if (
    !Array.isArray(value) &&
    prototype !== Object.prototype &&
    prototype !== null
  ) {
    return value;
  }

  const result: object = Array.isArray(value)
    ? []
    : Object.create(prototype);

  seen.set(value, result);

  for (const key of Reflect.ownKeys(value)) {
    if (Array.isArray(value) && key === "length") continue;

    const descriptor = Object.getOwnPropertyDescriptor(value, key);

    if (!descriptor) continue;

    if ("value" in descriptor) {
      descriptor.value = cloneConfig(descriptor.value, seen);
    }

    Object.defineProperty(result, key, descriptor);
  }

  return result as T;
}

export interface RegisteredConnection {
  readonly name: string;
  readonly definition: ConnectionDefinition<any>;
  readonly driver: AnyDatabaseDriver;
  state: ConnectionState;
  native: unknown;
  hasNative: boolean;
  connectPromise?: Promise<unknown>;
  disconnectPromise?: Promise<void>;
}

export class ConnectionRegistry {
  private readonly connections = new Map<string, RegisteredConnection>();
  private readonly drivers = new Map<string, AnyDatabaseDriver>();

  constructor(drivers: readonly AnyDatabaseDriver[]) {
    for (const driver of drivers) {
      if (
      typeof driver.id !== "string" ||
      !driver.id.trim() ||
      typeof driver.engine !== "string" ||
      !driver.engine.trim()
    ) {
        throw new DBootError({
          code: "DRIVER_INVALID_IDENTITY",
          category: "driver",
          message: "Every driver must define an id and engine."
        });
      }

      if (this.drivers.has(driver.id)) {
        throw new DBootError({
          code: "DRIVER_DUPLICATE",
          category: "driver",
          message: `Driver "${driver.id}" is already registered.`
        });
      }

      this.drivers.set(driver.id, driver);
    }
  }

  register(name: string, definition: ConnectionDefinition<any>): void {
    if (!name.trim()) {
      throw new DBootError({
        code: "CONNECTION_INVALID_NAME",
        category: "configuration",
        message: "Connection name must not be empty."
      });
    }

    if (this.connections.has(name)) {
      throw new DBootError({
        code: "CONNECTION_ALREADY_REGISTERED",
        category: "registry",
        message: `Connection "${name}" is already registered.`,
        connectionName: name
      });
    }

    const candidates = [...this.drivers.values()].filter(
      (driver) => driver.engine === definition.engine
    );

    const driver = definition.driver !== undefined
      ? this.drivers.get(definition.driver)
      : candidates.length === 1
        ? candidates[0]
        : undefined;

    if (!driver || driver.engine !== definition.engine) {
      throw new DBootError({
        code: "DRIVER_RESOLUTION_FAILED",
        category: "driver",
        message: `A compatible driver could not be resolved for "${name}".`,
        connectionName: name
      });
    }

    this.connections.set(name, {
      name,
      definition: Object.freeze({
        ...definition,
        config: cloneConfig(definition.config)
      }),
      driver,
      state: "registered",
      native: undefined,
      hasNative: false
    });
  }

  get(name: string): RegisteredConnection {
    const connection = this.connections.get(name);

    if (!connection) {
      throw new DBootError({
        code: "CONNECTION_NOT_FOUND",
        category: "registry",
        message: `Connection "${name}" is not registered.`,
        connectionName: name
      });
    }

    return connection;
  }

  has(name: string): boolean {
    return this.connections.has(name);
  }

  list(): ConnectionInfo[] {
    return [...this.connections.values()].map((connection) => ({
      name: connection.name,
      engine: connection.definition.engine,
      driver: connection.driver.id,
      state: connection.state
    }));
  }


  values(): RegisteredConnection[] {
    return [...this.connections.values()];
  }
}
