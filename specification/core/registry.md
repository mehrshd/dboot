# Connection Registry

## 1. Purpose

The registry stores and manages connection definitions belonging
to one DBoot instance.

Each DBoot instance MUST own an independent registry.

## 2. Required Operations

A registry implementation MUST support:

- Register connection definitions during instance construction.
- Retrieve a connection by name.
- Check whether a name is registered.
- Enumerate registered connections.

Connection definitions are static for the lifetime of a DBoot instance
in the initial public API.

SDKs MUST NOT expose runtime registration or removal unless a future
specification explicitly defines those operations.

## 3. Registration Rules

Registration MUST be atomic.

If registration fails, the registry MUST remain unchanged.

A name already in use MUST NOT be overwritten implicitly.

Names MUST be compared consistently and exactly as defined
by the SDK contract.

## 4. Retrieval

Retrieval by name MUST return the matching registered connection.

An unknown name MUST produce a predictable not-found result
or a documented equivalent.

Retrieval MUST NOT create a connection as a side effect.

## 5. Enumeration

Enumeration MUST represent the current registry contents.

The returned information MUST NOT expose secrets.

The SDK MUST document whether enumeration returns snapshots
or live views.

## 6. Definition Lifetime

A registered connection definition MUST remain in the registry
until the DBoot instance is disposed.

Disconnecting a connection releases its active native resources
but MUST NOT remove its definition.

A disconnected connection MUST remain eligible for reconnection
while its DBoot instance is ready.

Instance shutdown releases active resources but does not require
individual connection definitions to be removed.

## 7. Concurrency

Implementations MUST protect registry consistency when operations
are performed concurrently.

Connection registration during instance construction MUST be atomic.

Concurrent retrieval and connection lifecycle operations MUST
have deterministic, documented behavior.

## 8. Isolation

A registry MUST NOT share connection entries implicitly with
another DBoot instance.

No global default registry is required by this specification.

## 9. Driver Identity

Driver identifiers MUST be non-empty and unique within an instance.

Supplying multiple drivers with the same identifier MUST cause
instance creation to fail with a documented driver error.

Driver identity validation MUST complete before connection definitions
are registered.

