# Driver Contract

## 1. Purpose

A driver provides the database-specific implementation used by
a DBoot SDK to communicate with a database engine.

Drivers preserve native database behavior and expose the
capabilities supported by their implementation.

## 2. Responsibilities

A driver MUST:

- Identify the database engine it supports.
- Validate its configuration.
- Establish and manage native database resources.
- Report connection lifecycle results.
- Expose its supported capabilities.
- Release resources it owns.
- Preserve useful native error information.

### Configuration Validation

A driver MUST provide a configuration validation operation for every
connection definition it manages.

Validation MAY be synchronous or asynchronous. The SDK MUST await
asynchronous validation and MUST complete validation for every registered
connection before the DBoot instance becomes ready.

The validation operation MUST NOT establish a physical database
connection or allocate long-lived native resources.

Invalid configuration MUST produce a documented configuration error.

Validation MUST NOT expose credentials or other sensitive values
in error messages.

## 3. Driver Identity

A driver MUST expose two stable identifiers:

- `id`: Identifies the driver implementation and MUST be unique
  within an SDK driver registry.
- `engine`: Identifies the database engine supported by the driver.
  It is used for compatibility checks.

Connection definitions that explicitly select a driver MUST reference
its `id`. The selected driver's `engine` MUST match the connection
definition's engine.

Multiple driver implementations MAY support the same engine,
but their `id` values MUST be distinct.

Driver selection MUST NOT depend on connection names.

When exactly one registered driver supports an engine, an SDK MAY resolve
it automatically. When multiple registered drivers support the same engine,
the connection definition MUST identify the intended driver explicitly.


## 4. Native Client

A driver MAY use a native client library from its language ecosystem.

The driver owns interactions with that client.

The SDK core MUST NOT depend on database-specific clients.

A driver MUST NOT require another database driver to operate.

## 5. Connection Ownership

A driver owns the native resources created for its managed connection.

The driver MUST define:

- How resources are created.
- How connection state is reported.
- How resources are released.
- How partial initialization is cleaned up.

Resources MUST NOT be shared between independent connections
unless the native client explicitly supports and documents that model.

## 6. Capabilities

A driver MUST declare the capabilities it supports.

Capability declarations MUST reflect the actual driver implementation
and underlying database behavior.

Unsupported capabilities MUST NOT be silently simulated.

## 7. Native API Access

A driver SHOULD expose access to useful native client functionality
when doing so does not compromise resource ownership or lifecycle safety.

DBoot MUST NOT hide essential database-specific functionality
behind an artificially unified API.

## 8. Errors

A driver MUST report failures through the SDK error contract.

Useful native error codes and diagnostic information SHOULD
remain accessible.

Credentials and sensitive configuration MUST NOT appear in errors.

## 9. Compatibility

A driver MUST satisfy the common driver contract and applicable
conformance tests.

Database-specific behavior MAY extend the common contract without
changing its meaning.
