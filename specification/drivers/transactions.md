# Transactions

## 1. Purpose

Transactions represent database-native transactional operations
managed through a DBoot driver.

DBoot does not define one artificial transaction model for all
database engines.

## 2. Capabilities

A driver MUST declare `transaction.basic` when it supports transactions. If this capability is absent, transaction operations are unsupported.

Additional transaction capabilities MAY include:

- Configurable isolation levels.
- Savepoints.
- Nested transactions.
- Read-only transactions.
- Distributed transaction support.

A capability MUST only be declared when the driver and underlying
database can provide it.

## 3. Transaction Lifecycle

Where transactions are supported, the driver MUST expose the
native operations needed to:

- Begin a transaction.
- Commit a transaction.
- Roll back a transaction.

The SDK MUST ensure that transaction resources are released
according to the native client lifecycle.

## 4. Failure Handling

A failed commit MUST be reported as a transaction failure.

The SDK MUST NOT automatically assume that a failed commit
means the transaction was rolled back.

The driver SHOULD preserve native error and transaction state
information where available.

## 5. Isolation

Transaction isolation MUST follow the underlying database semantics.

The SDK MUST NOT promise an isolation level that the database
or driver cannot provide.

## 6. Connection Scope

Transactions MUST be associated with the connection or native
session that created them.

A transaction MUST NOT silently move between independent connections.

## 7. Cross-Database Transactions

DBoot MUST NOT imply atomic transactions across independent
database connections.

Distributed transaction coordination is outside the required
scope of the initial specification.

## 8. Native Extensions

Drivers MAY expose additional transaction operations provided
by their database engine.

These operations MUST remain distinguishable from common
transaction capabilities.
