# Document Database Drivers

## 1. Scope

Document drivers provide access to document-oriented databases
through their native client APIs.

## 2. Required Operations

Every Document driver MUST expose the essential native document
operations required by its database model.

These operations MUST include the applicable forms of:

- Database selection.
- Collection access.
- Document insertion.
- Document retrieval.
- Document updates.
- Document deletion.

The `document.operations` capability MUST be declared by every
Document driver.

Exact operation names and result structures MAY follow
the native client conventions.

## 3. Optional Operations

The following functionality MAY be supported:

- Aggregation.
- Native commands.
- Database-specific operations.

Optional functionality MUST be declared through capabilities
where applicable.

## 4. API Design

Document drivers MUST NOT be forced to expose a SQL query interface.

The SDK MUST preserve native collection, document and command
operations where provided by the database client.

## 5. Sessions

Drivers MAY expose native sessions when supported.

A driver supporting native sessions MUST declare `session.native`.

Session ownership and lifecycle MUST be documented.

## 6. Transactions

Document database transaction behavior MUST follow the underlying
database's actual capabilities and deployment requirements.

A driver MUST declare `transaction.basic` only when the current
database environment can provide the required transaction lifecycle.

## 7. Native Functionality

Database-specific operations SHOULD remain accessible.

The common DBoot API MUST NOT prevent applications from using
features unique to their document database.
