# Core Architecture

## 1. Purpose

DBoot provides a consistent way to initialize, access and manage
multiple database connections across different programming languages.

DBoot is infrastructure, not an ORM or database abstraction that
hides native database behavior.

## 2. Architecture

DBoot consists of four independent layers:

### Specification

Defines shared contracts, behavior, capabilities and compatibility rules.

### SDK

Provides a native implementation of the specification for a programming
language and runtime.

### Driver

Connects an SDK to a database using its native client and preserves
database-specific capabilities.

### Integration

Connects an SDK to an application framework without making that
framework a requirement of DBoot.

## 3. Independence

The specification must not depend on any programming language.

SDKs must not depend on a specific application framework.

Drivers must not depend on unrelated database drivers.

Integrations must remain optional.

## 4. Extensibility

New languages, runtimes, frameworks and database engines must be
addable without redesigning the existing architecture.

A new SDK must implement the shared specification.

A new integration must use the public SDK API.

A new driver must implement the relevant driver contracts and declare
its supported capabilities.

## 5. Native Behavior

DBoot must not force different database models into one artificial API.

SQL drivers expose SQL operations and native transaction behavior.

Document drivers expose document operations and native session behavior.

The SDK may provide common management operations, but database-specific
operations remain available through the native driver interface.

## 6. Connections

Applications may define multiple named connections.

Connection names are user-defined and must not be restricted to
predefined names.

Each connection has independent configuration, state and lifecycle.

## 7. Framework Support

Framework integrations are optional.

The core SDK must work without Express, NestJS, Django, Laravel,
Spring or any other framework.

## 8. Dependencies

The core implementation should avoid unnecessary external dependencies.

Drivers may use native database clients.

Every external dependency must have a clear purpose and be evaluated
before adoption.
