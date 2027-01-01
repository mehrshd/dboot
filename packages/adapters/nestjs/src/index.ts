import {
  Inject,
  Module
} from "@nestjs/common";

import type {
  DynamicModule,
  FactoryProvider,
  ModuleMetadata,
  OnModuleDestroy,
  OnModuleInit,
  Provider
} from "@nestjs/common";

import { createDBoot } from "@dboot/core";

import type {
  DBoot,
  DBootOptions
} from "@dboot/core";

export const DBOOT_INSTANCE = Symbol.for("@dboot/DBOOT_INSTANCE");

const DBOOT_OPTIONS = Symbol.for("@dboot/DBOOT_OPTIONS");

export type DBootNestOptions = DBootOptions;

export interface DBootNestAsyncOptions {
  imports?: ModuleMetadata["imports"];
  inject?: FactoryProvider["inject"];
  useFactory: (...dependencies: any[]) =>
    | DBootNestOptions
    | Promise<DBootNestOptions>;
  global?: boolean;
}

class DBootLifecycle implements OnModuleInit, OnModuleDestroy {
  constructor(
    private readonly db: DBoot,
    private readonly options: DBootNestOptions
  ) {}

  async onModuleInit(): Promise<void> {
    try {
      await this.db.initialize();

      for (const name of Object.keys(this.options.connections ?? {})) {
        await this.db.connect(name);
      }
    } catch (error) {
      if (this.db.state === "ready" || this.db.state === "failed") {
        try {
          await this.db.shutdown();
        } catch {
          // Preserve the original initialization error.
        }
      }

      throw error;
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.db.state === "ready" || this.db.state === "failed") {
      await this.db.shutdown();
    }
  }
}

@Module({})
export class DBootModule {
  static forRoot(options: DBootNestOptions): DynamicModule {
    return this.forRootAsync({
      useFactory: () => options
    });
  }

  static forRootAsync(options: DBootNestAsyncOptions): DynamicModule {
    const optionsProvider: FactoryProvider<DBootNestOptions> = {
      provide: DBOOT_OPTIONS,
      useFactory: options.useFactory,
      inject: options.inject ?? []
    };

    const dbProvider: FactoryProvider<DBoot> = {
      provide: DBOOT_INSTANCE,
      useFactory: (config: DBootNestOptions) => createDBoot(config),
      inject: [DBOOT_OPTIONS]
    };

    const lifecycleProvider: FactoryProvider<DBootLifecycle> = {
      provide: DBootLifecycle,
      useFactory: (
        db: DBoot,
        config: DBootNestOptions
      ) => new DBootLifecycle(db, config),
      inject: [DBOOT_INSTANCE, DBOOT_OPTIONS]
    };

    return {
      module: DBootModule,
      global: options.global ?? false,
      imports: options.imports ?? [],
      providers: [
        optionsProvider,
        dbProvider,
        lifecycleProvider
      ] as Provider[],
      exports: [DBOOT_INSTANCE]
    };
  }
}

export function InjectDBoot(): ParameterDecorator {
  return Inject(DBOOT_INSTANCE);
}

export type { DBoot };
