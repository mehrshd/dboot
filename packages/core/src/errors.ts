import type { ErrorCategory } from "./types.ts";

export class DBootError extends Error {
  readonly code: string;
  readonly category: ErrorCategory;
  readonly connectionName?: string;

  constructor(options: {
    code: string;
    category: ErrorCategory;
    message: string;
    connectionName?: string;
    cause?: unknown;
  }) {
    super(options.message, { cause: options.cause });

    this.name = "DBootError";
    this.code = options.code;
    this.category = options.category;
    this.connectionName = options.connectionName;
  }
}
