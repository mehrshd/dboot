# SQL Driver Conformance

These scenarios apply to SQL drivers.

### DBOOT-SQL-001 — Baseline Query Execution

**Requirement:** SQL drivers MUST support `query.execution`.

**Preconditions:** A configured SQL connection and isolated test database.

**Expected Outcome:** A valid SQL statement executes successfully.

**Cleanup:** Close the connection and release resources.

### DBOOT-SQL-002 — Invalid SQL

**Requirement:** Invalid SQL MUST produce a documented query error.

**Expected Outcome:** The error follows the SDK error contract and preserves useful native diagnostic information.

**Cleanup:** Close the connection.

### DBOOT-SQL-003 — Parameterized Queries

**Requirement:** SQL drivers MUST support `query.parameterized` with safe parameter binding.

**Expected Outcome:** Parameters are bound safely and are not converted into unsafe string interpolation.

**Cleanup:** Remove test data and close the connection.

### DBOOT-SQL-004 — Query Result Preservation

**Requirement:** Query results MUST preserve useful native result information.

**Expected Outcome:** Documented result data and available metadata remain accessible.

**Cleanup:** Close the connection.

### DBOOT-SQL-005 — Prepared Statements

**Requirement:** Drivers declaring `query.prepared-statements` MUST support prepared statement execution.

**Expected Outcome:** A valid prepared statement executes according to native semantics.

**Cleanup:** Release prepared statement resources.

### DBOOT-SQL-006 — Streaming Results

**Requirement:** Drivers declaring `query.streaming` MUST support streaming results.

**Expected Outcome:** Results can be consumed incrementally and native streaming resources are released.

**Cleanup:** Close streams and release the connection.

### DBOOT-SQL-007 — Transaction Lifecycle

**Requirement:** Drivers declaring `transaction.basic` MUST support native begin, commit and rollback operations.

**Expected Outcome:** Each operation follows the database's native transaction semantics and remains scoped to its originating connection.

**Cleanup:** Release transaction resources and verify test data state.

### DBOOT-SQL-008 — Unsupported Transactions

**Requirement:** Drivers without `transaction.basic` MUST reject transaction operations.

**Expected Outcome:** A documented unsupported-capability error is returned.

**Cleanup:** Close the connection.
