export type InstanceState =
  | "created"
  | "initializing"
  | "ready"
  | "shutting_down"
  | "disposed"
  | "failed";

export type ConnectionState =
  | "registered"
  | "connecting"
  | "connected"
  | "disconnecting"
  | "disconnected"
  | "failed";

export type ErrorCategory =
  | "configuration"
  | "driver"
  | "connection"
  | "lifecycle"
  | "query"
  | "transaction"
  | "monitoring"
  | "registry";

export interface DatabaseDriver<
  TConfig = unknown,
  TNative = unknown,
  TEngine extends string = string,
  TId extends string = string
> {
  readonly id: TId;
  readonly engine: TEngine;
  readonly capabilities: readonly string[];
  validate(config: TConfig): void | Promise<void>;
  connect(config: TConfig): Promise<TNative>;
  disconnect(native: TNative): Promise<void>;
}

export type AnyDatabaseDriver = DatabaseDriver<any, any, string, string>;

export interface ConnectionDefinition<TConfig = unknown> {
  readonly engine: string;
  readonly driver?: string;
  readonly config: TConfig;
}

type DriverCountForEngine<
  TDrivers extends readonly AnyDatabaseDriver[],
  TEngine extends string,
  TCount extends unknown[] = []
> =
  TDrivers extends readonly [infer Head, ...infer Tail]
    ? Head extends DatabaseDriver<any, any, TEngine, any>
      ? Tail extends readonly AnyDatabaseDriver[]
        ? DriverCountForEngine<Tail, TEngine, [...TCount, unknown]>
        : never
      : Tail extends readonly AnyDatabaseDriver[]
        ? DriverCountForEngine<Tail, TEngine, TCount>
        : never
    : TCount["length"];

type DriverConnectionDefinition<
  TDrivers extends readonly AnyDatabaseDriver[],
  TDriver
> =
  TDriver extends DatabaseDriver<
    infer TConfig,
    any,
    infer TEngine,
    infer TId
  >
    ? {
        readonly engine: TEngine;
        readonly config: TConfig;
      } & (
        DriverCountForEngine<TDrivers, TEngine> extends 1
          ? { readonly driver?: TId }
          : { readonly driver: TId }
      )
    : never;

export type ConnectionDefinitionFor<
  TDrivers extends readonly AnyDatabaseDriver[]
> = TDrivers[number] extends infer TDriver
  ? DriverConnectionDefinition<TDrivers, TDriver>
  : never;

export type ConnectionDefinitions<
  TDrivers extends readonly AnyDatabaseDriver[]
> = Record<string, ConnectionDefinitionFor<TDrivers>>;

type DriverForConnection<
  TDrivers extends readonly AnyDatabaseDriver[],
  TDefinition
> = TDefinition extends { readonly driver: infer TId }
  ? Extract<TDrivers[number], { readonly id: TId }>
  : TDefinition extends { readonly engine: infer TEngine }
    ? Extract<TDrivers[number], { readonly engine: TEngine }>
    : never;

export type NativeForConnection<
  TDrivers extends readonly AnyDatabaseDriver[],
  TDefinition
> = DriverForConnection<TDrivers, TDefinition> extends DatabaseDriver<
  any,
  infer TNative,
  any,
  any
>
  ? TNative
  : never;

export interface ConnectionInfo {
  readonly name: string;
  readonly engine: string;
  readonly driver: string;
  readonly state: ConnectionState;
}

export interface LoggingOptions {
  readonly enabled: boolean;
  readonly level: "debug" | "info" | "warn" | "error";
  readonly timestamp: boolean;
}

export interface DBootOptions<
  TDrivers extends readonly AnyDatabaseDriver[] = readonly AnyDatabaseDriver[],
  TConnections extends ConnectionDefinitions<TDrivers> = ConnectionDefinitions<TDrivers>
> {
  readonly drivers: TDrivers;
  readonly connections?: TConnections;
  readonly logging?: Partial<LoggingOptions>;
}

export interface DBoot<
  TDrivers extends readonly AnyDatabaseDriver[] = readonly AnyDatabaseDriver[],
  TConnections extends ConnectionDefinitions<TDrivers> = ConnectionDefinitions<TDrivers>
> {
  readonly state: InstanceState;

  initialize(): Promise<void>;
  hasConnection(name: keyof TConnections & string): boolean;
  getConnection(name: keyof TConnections & string): ConnectionInfo;
  getConnections(): ConnectionInfo[];

  connect<K extends keyof TConnections & string>(
    name: K
  ): Promise<NativeForConnection<TDrivers, TConnections[K]>>;

  getNativeConnection<K extends keyof TConnections & string>(
    name: K
  ): NativeForConnection<TDrivers, TConnections[K]>;

  disconnect(name: keyof TConnections & string): Promise<void>;
  shutdown(): Promise<void>;
}
