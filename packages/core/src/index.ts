export { DBootError } from "./errors.ts";

import { DBootInstance } from "./instance.ts";
import type {
  AnyDatabaseDriver,
  ConnectionDefinitions,
  DBoot,
  DBootOptions
} from "./types.ts";

export function createDBoot<
  const TDrivers extends readonly AnyDatabaseDriver[],
  const TConnections extends ConnectionDefinitions<TDrivers> = {}
>(
  options: DBootOptions<TDrivers, TConnections>
): DBoot<TDrivers, TConnections> {
  return new DBootInstance<TDrivers, TConnections>(options);
}

export type {
  AnyDatabaseDriver,
  ConnectionDefinition,
  ConnectionDefinitionFor,
  ConnectionDefinitions,
  ConnectionInfo,
  ConnectionState,
  DatabaseDriver,
  DBoot,
  DBootOptions,
  ErrorCategory,
  InstanceState,
  LoggingOptions,
  NativeForConnection
} from "./types.ts";
