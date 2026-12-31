# Domain Model

This document defines the shared concepts used by every DBoot SDK.

It describes behavior, not language-specific types or implementation details.

## 1. DBoot Instance

A DBoot instance is an independent runtime context responsible for
managing a collection of database connections.

Each instance owns its registry, configuration, lifecycle and
observability state.

Multiple DBoot instances MUST NOT share mutable connection state
implicitly.

## 2. Instance Lifecycle

A DBoot instance has an independent lifecycle.

Its shared states are:

- `created`
- `initializing`
- `ready`
- `shutting_down`
- `disposed`
- `failed`

Instance lifecycle behavior is defined in the Lifecycle specification.

## 3. Connection Definition

A connection definition describes how a database connection
should be created.

It contains:

- A user-defined connection name.
- A database engine identifier.
- Connection configuration.
- Optional driver-specific settings.
- Optional management settings.

Connection names are unique within one DBoot instance.

Names are not restricted to predefined values such as `primary`
or `default`.

## 4. Registered Connection

A registered connection is a connection definition known to
the DBoot registry.

Registration does not necessarily mean that a physical database
connection has already been established.

The implementation MUST distinguish registration from connection.

## 5. Driver

A driver implements the operations required to communicate with
a specific database engine.

A driver owns its native client interaction and database-specific
behavior.

Drivers declare their capabilities explicitly.

## 6. Connection State

Every registered connection exposes a lifecycle state.

The shared lifecycle states are:

- `registered`
- `connecting`
- `connected`
- `disconnecting`
- `disconnected`
- `failed`

Implementations MAY expose additional diagnostic states.

A lifecycle state MUST describe the actual state of the managed
connection, not merely the last requested operation.

## 7. Health State

Health describes whether a connection can currently be used.

Shared health states are:

- `healthy`
- `unhealthy`
- `unknown`

Health and lifecycle are separate concepts.

A connected connection is not automatically considered healthy.

## 8. Capabilities

A capability describes an operation or feature supported by
a driver.

Capabilities are explicit and discoverable.

The shared specification defines common capability identifiers,
but drivers may declare additional database-specific capabilities.

An unsupported capability MUST NOT silently behave as supported.

## 9. Native Resource

A native resource is a resource owned by a driver or its database
client, such as:

- A database client.
- A connection pool.
- A session.
- A cursor.
- A native transaction handle.

The driver is responsible for releasing resources it owns.

SDKs MUST NOT assume that every database uses the same resource model.

## 10. Transaction

A transaction represents a database-native transactional scope.

Transaction behavior, isolation levels, nesting and session
requirements depend on the database engine and driver.

The SDK MUST preserve those semantics.

Transactions across independent database connections are not
implicitly atomic.

## 11. Error

An error is a structured failure reported by the SDK or driver.

Errors expose a stable category while preserving useful native
error information when available.

Sensitive configuration MUST NOT be exposed through errors.

## 12. Observability Event

An observability event reports a relevant runtime occurrence.

Examples include connection attempts, connection recovery,
health changes and transaction outcomes.

Events MUST identify the relevant connection when applicable.

Sensitive credentials and query values MUST NOT be included
by default.
