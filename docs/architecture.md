# DBoot Architecture

## Core

The Core owns framework-independent infrastructure.

Responsibilities:
- Configuration management
- Connection registry
- Lifecycle orchestration
- Logging
- Health monitoring
- Error normalization
- Shared contracts

## Drivers

Each database driver owns its native database behavior.

Drivers must not depend on other database drivers.

Supported engines:
- PostgreSQL
- MySQL
- MariaDB
- MongoDB

## Adapters

Adapters integrate DBoot with application frameworks.

- NestJS
- Express.js

Framework-specific logic must never enter Core.

## Architecture Rules

1. Keep dependencies minimal.
2. Avoid unnecessary abstractions.
3. Preserve native database capabilities.
4. Isolate connection state.
5. Handle resource cleanup explicitly.
6. Never expose credentials in logs.
7. Make terminal logging automatic.
8. Keep public APIs simple and predictable.
