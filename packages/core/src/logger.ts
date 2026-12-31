import type { LoggingOptions } from "./types.ts";
import { DBootError } from "./errors.ts";

const priorities = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3
} as const;

const safeMetadataKeys = new Set([
  "connection",
  "driver",
  "duration",
  "operation",
  "state",
  "count",
  "attempt"
]);

function sanitizeMetadata(
  metadata: Record<string, unknown>
): Record<string, string | number | boolean | null> {
  const safe: Record<string, string | number | boolean | null> = {};

  for (const [key, value] of Object.entries(metadata)) {
    if (!safeMetadataKeys.has(key)) continue;

    if (
      value === null ||
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      safe[key] = value;
    }
  }

  return safe;
}

function invalidLoggingConfiguration(): never {
  throw new DBootError({
    code: "LOGGING_CONFIGURATION_INVALID",
    category: "configuration",
    message: "Logging configuration is invalid."
  });
}

export class Logger {
  private readonly options: LoggingOptions;

  constructor(options: Partial<LoggingOptions> = {}) {
    if (!options || typeof options !== "object" || Array.isArray(options)) {
      invalidLoggingConfiguration();
    }

    if (
      options.enabled !== undefined &&
      typeof options.enabled !== "boolean"
    ) {
      invalidLoggingConfiguration();
    }

    if (
      options.level !== undefined &&
      !Object.hasOwn(priorities, options.level)
    ) {
      invalidLoggingConfiguration();
    }

    if (
      options.timestamp !== undefined &&
      typeof options.timestamp !== "boolean"
    ) {
      invalidLoggingConfiguration();
    }

    this.options = {
      enabled: options.enabled ?? true,
      level: options.level ?? "info",
      timestamp: options.timestamp ?? true
    };
  }

  log(
    level: keyof typeof priorities,
    event: string,
    metadata: Record<string, unknown> = {}
  ): void {
    if (!this.options.enabled) return;
    if (priorities[level] < priorities[this.options.level]) return;

    const timestamp = this.options.timestamp
      ? `${new Date().toISOString()} `
      : "";

    const output = {
      ...sanitizeMetadata(metadata),
      event
    };

    const message = `${timestamp}[DBoot] ${level.toUpperCase()} ${JSON.stringify(output)}`;
    const method = level === "debug" ? "log" : level;

    console[method](message);
  }
}
