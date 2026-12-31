# DBoot

**Database Bootstrap & Management Infrastructure**

DBoot is a language-independent project for initializing and managing
multiple database connections through native SDKs.

## Architecture

DBoot is built around a shared specification with independent
language SDKs, database drivers and optional framework integrations.

- Specification defines shared behavior.
- SDKs provide native implementations.
- Drivers preserve database-specific capabilities.
- Integrations connect DBoot to application frameworks.

## Design Principles

- Language and framework independence.
- Native database behavior.
- Multiple independent connections.
- Explicit lifecycle management.
- Built-in terminal logging.
- Consistent monitoring and errors.
- Extensible architecture.
- Minimal dependencies.

## Specification

See [`specification/`](specification/README.md).

## Conformance

See [`conformance/`](specification/specification/conformance/README.md).

## Status

Core TypeScript implementation is under development.
The PostgreSQL driver and framework integrations are not implemented yet.
