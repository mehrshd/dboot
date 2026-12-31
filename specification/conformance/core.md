# Core Conformance

These scenarios verify shared DBoot instance and registry behavior.

## Instance Lifecycle

### DBOOT-CORE-001 — Initial Instance State

**Requirement:** A new instance MUST begin in `created`.

**Expected Outcome:** The instance reports `created` before initialization.

**Cleanup:** None.

### DBOOT-CORE-002 — Successful Initialization

**Requirement:** Successful initialization MUST transition through `initializing` to `ready`.

**Expected Outcome:** The instance reaches `ready` only after successful initialization.

**Cleanup:** Shut down the instance.

### DBOOT-CORE-003 — Operations Before Ready

**Requirement:** Operations that establish, release, or expose native connection resources MUST be rejected before the instance reaches `ready`.

**Expected Outcome:** The operation fails through the documented error mechanism. Connection definitions supplied during instance creation remain registered, but no physical connection is opened.

**Cleanup:** Release any resources created by the test.

### DBOOT-CORE-004 — Initialization Failure

**Requirement:** Initialization failure MUST be reported and partial resources MUST be cleaned up where possible.

**Expected Outcome:** The instance reports `failed` and preserves diagnostic information.

**Cleanup:** Retry cleanup when supported.

### DBOOT-CORE-005 — Disposed Instance

**Requirement:** A disposed instance MUST NOT be initialized or reused.

**Expected Outcome:** Subsequent initialization and connection operations are rejected.

**Cleanup:** None.

## Registry

### DBOOT-CORE-006 — Connection Registration

**Requirement:** A connection definition supplied during instance creation MUST be retrievable
by its exact name after successful initialization.

**Preconditions:** A valid connection definition supplied to the instance factory.

**Expected Outcome:** The connection is discoverable through the documented
connection lookup API.

**Cleanup:** Shut down the instance.

### DBOOT-CORE-007 — Duplicate Driver Identity

**Requirement:** Drivers with duplicate identifiers supplied during instance creation MUST be rejected.

**Preconditions:** The instance factory receives multiple drivers with the same identifier.

**Expected Outcome:** Instance creation fails with a documented driver error; no partially initialized instance is returned.

**Cleanup:** None.

### DBOOT-CORE-008 — Failed Registration

**Requirement:** Invalid connection definitions MUST cause instance creation to fail without
producing a usable partially initialized instance.

**Expected Outcome:** The factory reports a documented configuration or
registry error.

**Cleanup:** Release any resources allocated during construction, if applicable.

### DBOOT-CORE-009 — Unknown Connection

**Requirement:** Retrieving an unknown name MUST produce a predictable not-found result.

**Expected Outcome:** No connection is created as a side effect.

**Cleanup:** None.

### DBOOT-CORE-010 — Registry Isolation

**Requirement:** Separate DBoot instances MUST maintain independent registries.

**Expected Outcome:** Defining a connection in one instance does not make it accessible from another.

**Cleanup:** Shut down both instances.

### DBOOT-CORE-011 — Safe Enumeration

**Requirement:** Registry enumeration MUST NOT expose credentials or sensitive configuration.

**Expected Outcome:** Only documented public connection information is returned.

**Cleanup:** Shut down the instance.

## Connection Management

### DBOOT-CORE-012 — Registration Without Connection

**Requirement:** Supplying a connection definition during instance creation MUST NOT implicitly
establish a physical database connection.

**Expected Outcome:** After initialization, the connection remains in `registered`
state until an explicit connect operation is requested.

**Cleanup:** Shut down the instance.

### DBOOT-CORE-013 — User-Defined Names

**Requirement:** Connection names MUST be user-defined and MUST NOT be restricted to predefined names.

**Expected Outcome:** A valid custom name supplied in the instance definitions
can be retrieved after initialization.

**Cleanup:** Shut down the instance.

### DBOOT-CORE-014 — Independent Connections

**Requirement:** Multiple connections MUST be independently manageable.

**Expected Outcome:** Operating on one connection does not implicitly alter unrelated connections.

**Cleanup:** Shut down the instance.

### DBOOT-CORE-015 — Confirmed Connection State

**Requirement:** A connection MUST NOT report `connected` before native connection establishment is confirmed.

**Expected Outcome:** Reported lifecycle states match confirmed driver outcomes.

**Cleanup:** Disconnect and release resources.

## Configuration

### DBOOT-CORE-016 — Configuration Isolation

**Requirement:** External mutation MUST NOT silently alter registered connection configuration.

**Expected Outcome:** Runtime configuration remains isolated according to the SDK contract.

**Cleanup:** Shut down the instance.


### DBOOT-CORE-018 — Complete Shutdown

**Requirement:** Shutdown MUST attempt to release all resources owned by the instance.

**Expected Outcome:** Successfully released resources are no longer active and the instance reaches `disposed` only after cleanup completes.

**Cleanup:** None.

### DBOOT-CORE-019 — Independent Cleanup Attempts

**Requirement:** Failure to clean up one connection MUST NOT prevent cleanup attempts for unrelated connections.

**Expected Outcome:** Every eligible connection receives a cleanup attempt and failures are reported.

**Cleanup:** Retry remaining cleanup when supported.

### DBOOT-CORE-020 — Failed Cleanup Recovery

**Requirement:** Incomplete cleanup MUST be reported and remaining resource ownership MUST be preserved.

**Expected Outcome:** A subsequent shutdown attempt can retry cleanup without losing track of remaining resources.

**Cleanup:** Retry shutdown until resources are released.

## Errors and Observability

### DBOOT-CORE-021 — Stable Error Information

**Requirement:** Errors MUST expose their documented stable code and category.

**Expected Outcome:** Applications can identify the failure without parsing its message.

**Cleanup:** None.

### DBOOT-CORE-022 — Secret Protection

**Requirement:** Secrets MUST NOT appear in errors, logs or diagnostic output.

**Expected Outcome:** Sensitive values are absent from captured diagnostic output.

**Cleanup:** Clear test credentials.

### DBOOT-CORE-023 — Logging Configuration

**Requirement:** Built-in logging MUST follow configured enabled state and minimum level.

**Expected Outcome:** Events respect the configured logging behavior.

**Cleanup:** Restore test logging configuration.


## Driver Configuration Validation

### DBOOT-CORE-024 — Validate Definitions Before Ready

**Requirement:** The SDK MUST validate every registered connection
definition in deterministic order before transitioning the instance to `ready`.
Validation MUST stop at the first failure and MUST NOT open physical database
connections or allocate long-lived native resources.

**Expected Outcome:** Initialization waits for each synchronous or asynchronous
validation operation before proceeding. The instance reaches `ready` only after
all validations succeed. On failure, subsequent definitions are not validated
and the instance enters `failed`.

**Cleanup:** Shut down the instance.

### DBOOT-CORE-025 — Validation Failure

**Requirement:** A failed driver configuration validation MUST cause instance
initialization to fail and the instance to enter `failed`.

**Expected Outcome:** The error identifies the affected connection through the
documented error contract and does not expose credentials or sensitive
configuration. No physical connection is opened for the failed initialization.

**Cleanup:** Shut down the failed instance when supported.
