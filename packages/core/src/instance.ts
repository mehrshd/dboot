import { DBootError } from "./errors.ts";
import { Logger } from "./logger.ts";
import {
  cloneConfig,
  ConnectionRegistry,
  type RegisteredConnection
} from "./registry.ts";
import type {
  ConnectionInfo,
  DBoot,
  DBootOptions,
  InstanceState,
  AnyDatabaseDriver,
  ConnectionDefinitions,
  NativeForConnection
} from "./types.ts";

export class DBootInstance<
  TDrivers extends readonly AnyDatabaseDriver[] = readonly AnyDatabaseDriver[],
  TConnections extends ConnectionDefinitions<TDrivers> = ConnectionDefinitions<TDrivers>
> implements DBoot<TDrivers, TConnections> {
  private currentState: InstanceState = "created";
  private readonly registry: ConnectionRegistry;
  private readonly logger: Logger;

  constructor(options: DBootOptions<TDrivers, TConnections>) {
    this.registry = new ConnectionRegistry(options.drivers);
    this.logger = new Logger(options.logging);

    for (const [name, definition] of Object.entries(options.connections ?? {})) {
      this.registry.register(name, definition);
    }
  }

  get state(): InstanceState {
    return this.currentState;
  }

  async initialize(): Promise<void> {
    if (this.currentState !== "created") {
      throw new DBootError({
        code: "INSTANCE_INVALID_STATE",
        category: "lifecycle",
        message: `Cannot initialize an instance in "${this.currentState}" state.`
      });
    }

    this.currentState = "initializing";

    try {
      for (const connection of this.registry.values()) {
        try {
          await connection.driver.validate(
            cloneConfig(connection.definition.config)
          );
        } catch (cause) {
          throw new DBootError({
            code: "CONNECTION_CONFIGURATION_INVALID",
            category: "configuration",
            message: `Configuration validation failed for connection "${connection.name}".`,
            connectionName: connection.name,
            cause
          });
        }
      }

      this.currentState = "ready";
      this.logger.log("info", "instance.ready");
    } catch (error) {
      this.currentState = "failed";
      throw error;
    }
  }

  hasConnection(name: string): boolean {
    return this.registry.has(name);
  }

  getConnection(name: string): ConnectionInfo {
    const connection = this.registry.get(name);

    return {
      name: connection.name,
      engine: connection.definition.engine,
      driver: connection.driver.id,
      state: connection.state
    };
  }

  getConnections(): ConnectionInfo[] {
    return this.registry.list();
  }

  async connect<K extends keyof TConnections & string>(
    name: K
  ): Promise<NativeForConnection<TDrivers, TConnections[K]>> {
    this.assertReady();

    const connection = this.registry.get(name);

    if (connection.state === "connected") {
      return connection.native as NativeForConnection<TDrivers, TConnections[K]>;
    }

    if (connection.state === "connecting" && connection.connectPromise) {
      return connection.connectPromise as Promise<
        NativeForConnection<TDrivers, TConnections[K]>
      >;
    }

    if (connection.state === "disconnecting" && connection.disconnectPromise) {
      await connection.disconnectPromise;
      return this.connect(name);
    }

    connection.state = "connecting";

    connection.connectPromise = (async () => {
      try {
        const native = await connection.driver.connect(
          cloneConfig(connection.definition.config)
        );

        connection.native = native;
        connection.hasNative = true;
        connection.state = "connected";

        this.logger.log("info", "connection.connected", {
          connection: name,
          driver: connection.driver.id
        });

        return native;
      } catch (cause) {
        connection.state = "failed";

        throw new DBootError({
          code: "CONNECTION_FAILED",
          category: "connection",
          message: `Connection "${name}" could not be established.`,
          connectionName: name,
          cause
        });
      } finally {
        connection.connectPromise = undefined;
      }
    })();

    return connection.connectPromise as Promise<
      NativeForConnection<TDrivers, TConnections[K]>
    >;
  }

  getNativeConnection<K extends keyof TConnections & string>(
    name: K
  ): NativeForConnection<TDrivers, TConnections[K]> {
    this.assertReady();

    const connection = this.registry.get(name);

    if (connection.state !== "connected") {
      throw new DBootError({
        code: "CONNECTION_NOT_CONNECTED",
        category: "connection",
        message: `Connection "${name}" is not connected.`,
        connectionName: name
      });
    }

    return connection.native as NativeForConnection<TDrivers, TConnections[K]>;
  }

  async disconnect(name: string): Promise<void> {
    this.assertReady();

    const connection = this.registry.get(name);
    await this.disconnectResource(connection);
  }

  async shutdown(): Promise<void> {
    if (this.currentState === "disposed") return;

    if (this.currentState !== "ready" && this.currentState !== "failed") {
      throw new DBootError({
        code: "INSTANCE_INVALID_STATE",
        category: "lifecycle",
        message: `Cannot shut down an instance in "${this.currentState}" state.`
      });
    }

    this.currentState = "shutting_down";

    const failures: unknown[] = [];

    for (const connection of this.registry.values()) {
      try {
        if (connection.state === "connecting" && connection.connectPromise) {
          await connection.connectPromise;
        }

        if (connection.hasNative) {
          await this.disconnectResource(connection);
        }
      } catch (error) {
        failures.push(error);
      }
    }

    if (failures.length > 0) {
      this.currentState = "failed";

      throw new DBootError({
        code: "INSTANCE_SHUTDOWN_FAILED",
        category: "lifecycle",
        message: `${failures.length} connection resource(s) could not be released.`,
        cause: new AggregateError(failures)
      });
    }

    this.currentState = "disposed";
    this.logger.log("info", "instance.disposed");
  }

  private async disconnectResource(
    connection: RegisteredConnection
  ): Promise<void> {
    if (connection.connectPromise) {
      await connection.connectPromise;
    }

    if (connection.disconnectPromise) {
      return connection.disconnectPromise;
    }

    if (!connection.hasNative) {
      connection.state = "disconnected";
      return;
    }

    connection.state = "disconnecting";

    connection.disconnectPromise = (async () => {
      try {
        await connection.driver.disconnect(connection.native);

        connection.native = undefined;
        connection.hasNative = false;
        connection.state = "disconnected";

        this.logger.log("info", "connection.disconnected", {
          connection: connection.name
        });
      } catch (cause) {
        connection.state = "failed";

        throw new DBootError({
          code: "CONNECTION_DISCONNECT_FAILED",
          category: "connection",
          message: `Connection "${connection.name}" could not be released.`,
          connectionName: connection.name,
          cause
        });
      } finally {
        connection.disconnectPromise = undefined;
      }
    })();

    return connection.disconnectPromise;
  }

  private assertReady(): void {
    if (this.currentState !== "ready") {
      throw new DBootError({
        code: "INSTANCE_NOT_READY",
        category: "lifecycle",
        message: `DBoot instance is not ready. Current state: "${this.currentState}".`
      });
    }
  }
}
