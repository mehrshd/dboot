# Driver Capabilities

## 1. Purpose

Capabilities describe the functionality supported by a driver.

They allow SDKs and applications to discover functionality
without assuming that every database behaves identically.

## 2. Required Baseline Capabilities

Every SQL driver MUST declare:

- `query.execution`
- `query.parameterized`

Every Document driver MUST declare:

- `document.operations`

These capabilities represent the minimum functionality required
by the corresponding driver contract.

## 3. Common Optional Capabilities

| Identifier | Meaning |
| --- | --- |
| `connection.health-check` | Active connection health verification. |
| `connection.pooling` | Native connection pooling. |
| `session.native` | Native database session support. |
| `command.native` | Database-specific native commands. |
| `transaction.basic` | Begin, commit and rollback operations. |
| `transaction.savepoints` | Transaction savepoint support. |
| `transaction.nested` | Native nested transaction support. |

## 4. SQL Optional Capabilities

| Identifier | Meaning |
| --- | --- |
| `query.prepared-statements` | Prepared statement support. |
| `query.streaming` | Streaming query results. |

## 5. Document Optional Capabilities

| Identifier | Meaning |
| --- | --- |
| `document.aggregation` | Document aggregation operations. |

## 6. Declaration

Drivers MUST declare all required baseline capabilities
applicable to their database model.

Drivers MUST explicitly declare optional capabilities they support.

Capability identifiers MUST be stable.

Drivers MAY declare additional capabilities using documented
driver-specific identifiers.

A driver MUST NOT declare capabilities that do not apply
to its database model.

## 7. Capability Availability

A declared capability MUST represent functionality that can
actually be used in the current driver and database environment.

Availability MAY depend on:

- Database engine version.
- Deployment topology.
- Driver version.
- Connection configuration.
- Database permissions.

The SDK MUST document how environment-dependent availability
is represented and reported.

## 8. Unsupported Capabilities

An unsupported optional capability MUST NOT be silently simulated.

Requests for unsupported operations MUST produce a clear,
documented error.

## 9. Native Extensions

Common capability identifiers do not limit native database features.

Applications MUST retain access to useful database-specific
functionality through the driver API.
