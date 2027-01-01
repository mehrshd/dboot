import { createDBoot } from "@dboot/core";

import type {
  DBoot,
  DBootOptions
} from "@dboot/core";

import type {
  RequestHandler
} from "express";

declare global {
  namespace Express {
    interface Request {
      dboot?: DBoot;
    }
  }
}

export type DBootExpressMiddleware = RequestHandler;

export interface DBootExpressInstance {
  readonly db: DBoot;
  readonly middleware: DBootExpressMiddleware;
  shutdown(): Promise<void>;
}

export async function createDBootExpress(
  options: DBootOptions
): Promise<DBootExpressInstance> {
  const db = createDBoot(options);

  try {
    await db.initialize();

    for (const name of Object.keys(options.connections ?? {})) {
      await db.connect(name);
    }
  } catch (error) {
    if (db.state === "ready" || db.state === "failed") {
      try {
        await db.shutdown();
      } catch {
        // Preserve the original initialization error.
      }
    }

    throw error;
  }

  const middleware: DBootExpressMiddleware = (request, _response, next) => {
    request.dboot = db;
    next();
  };

  return {
    db,
    middleware,

    async shutdown() {
      if (db.state === "ready" || db.state === "failed") {
        await db.shutdown();
      }
    }
  };
}
