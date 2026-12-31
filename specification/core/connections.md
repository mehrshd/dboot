# Connections

## 1. Connection Definition

A connection definition describes a database connection managed
by a DBoot instance.

Every definition MUST include:

- A user-defined name.
- A database engine identifier.
- Connection configuration.

Driver-specific and management options MAY also be provided.

## 2. Connection Names

Connection names MUST:

- Be unique within their DBoot instance.
- Be chosen by the application developer.
- Remain stable during the registered connection lifecycle.

DBoot MUST NOT reserve names such as `default`, `primary`,
`main` or `secondary`.

A connection name MUST NOT imply a database engine or connection role.

## 3. Multiple Connections

A DBoot instance MAY manage multiple connections.

Multiple connections MAY use:

- Different database engines.
- The same database engine with different configurations.
- Different drivers for the same database engine, where supported.

Each connection MUST maintain independent configuration,
resources, lifecycle and health state.

A failure in one connection MUST NOT automatically change
the state of unrelated connections.

## 4. Definition Registration

Connection definitions MUST be supplied when a DBoot instance is created.

The SDK MUST validate each definition and resolve its compatible driver
before the instance becomes ready.

Registration MUST NOT establish a physical database connection.

Connection names MUST be unique within the instance.

The initial public API MUST NOT expose runtime registration.

A failed definition MUST cause instance construction to fail without
leaving a partially usable instance.

## 5. Configuration Ownership

An SDK MUST prevent external mutation of a registered connection's
configuration from silently changing its runtime behavior.

The implementation MAY copy, normalize or otherwise safely
isolate configuration during registration.

Sensitive values MUST be protected from diagnostic output.

## 6. Connection Access

The public SDK API MUST provide a way to retrieve a registered
connection by its exact name.

It SHOULD provide a way to enumerate registered connection names
and their public status.

Enumeration MUST NOT expose credentials or sensitive configuration.

## 7. Definition Lifetime

Connection definitions MUST remain registered for the lifetime
of their DBoot instance.

Disconnecting a connection releases its active native resources
but MUST NOT remove its definition.

A disconnected connection MUST remain eligible for reconnection
while the instance is ready.

The initial public API MUST NOT expose runtime connection removal.

## 8. Isolation

Connection lifecycle operations MUST be scoped to their target
connection unless an explicit instance-wide operation is requested.

Instance-wide shutdown MUST attempt to release all resources
owned by the instance.

An individual connection failure MUST NOT prevent cleanup attempts
for other registered connections.

## 9. Driver Resolution

The SDK MUST resolve a registered connection to a compatible driver.

A connection MAY explicitly identify the driver implementation
it requires.

When no driver is explicitly identified, automatic resolution
MUST select a driver only when exactly one compatible candidate
is available.

If multiple compatible drivers are available, the SDK MUST require
an explicit selection or apply a documented, deterministic policy
configured by the application.

An unavailable or incompatible driver MUST produce a clear error.

The SDK MUST NOT silently select an unrelated driver.
