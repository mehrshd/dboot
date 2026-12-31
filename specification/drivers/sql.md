# SQL Drivers

## 1. Scope

SQL drivers provide access to relational databases through
their native SQL client APIs.

## 2. Query Operations

A SQL driver MUST expose a way to execute SQL statements.

Every SQL driver MUST support parameterized query execution.

The SDK MUST preserve access to:

- Query results.
- Affected row information where available.
- Native execution errors.
- Parameterized query execution.

The exact query API MAY differ between language SDKs.

## 3. Parameters

Parameterized queries MUST use safe parameter binding
provided by the native client or an equivalent safe mechanism.

Implementations MUST NOT silently convert parameterized queries
into unsafe string interpolation.

## 4. Results

Result representation MAY follow native client conventions.

The SDK MUST NOT discard useful metadata provided by the driver.

## 5. Optional Native Functionality

Drivers MAY expose native functionality such as:

- Prepared statements.
- Cursors.
- Streaming results.
- Batch execution.
- Database-specific commands.

Optional functionality MUST be declared through capabilities
where applicable.

## 6. Transactions

SQL transaction operations MUST follow the semantics of the
underlying database and native client.

A driver MUST declare `transaction.basic` when it supports
the required transaction lifecycle.

Isolation levels, nested transactions and savepoints MUST NOT
be assumed to be universally supported.
