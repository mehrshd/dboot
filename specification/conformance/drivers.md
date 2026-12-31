# Driver Conformance

These scenarios verify the common driver contract.

### DBOOT-DRIVER-001 — Stable Driver Identity

**Requirement:** A driver MUST expose a stable implementation identifier (`id`)
and a stable database engine identifier (`engine`). Driver IDs MUST be unique
within an SDK registry; multiple drivers MAY share an engine identifier.

**Expected Outcome:** Both identifiers remain stable and driver selection
uses the implementation ID while engine compatibility is checked separately.

**Cleanup:** None.

### DBOOT-DRIVER-002 — Driver Resolution

**Requirement:** Driver resolution MUST use engine compatibility rather than connection names.

**Expected Outcome:** An incompatible driver is rejected. Ambiguous automatic resolution requires explicit selection or a documented deterministic policy.

**Cleanup:** None.

### DBOOT-DRIVER-003 — Configuration Validation

**Requirement:** Drivers MUST validate their configuration.

**Expected Outcome:** Invalid configuration is rejected predictably, while valid configuration is accepted.

**Cleanup:** Release any partially initialized resources.

### DBOOT-DRIVER-004 — Native Resource Lifecycle

**Requirement:** Drivers MUST manage and release the native resources they own.

**Expected Outcome:** Successful connection, failed connection, disconnect and partial initialization follow the documented lifecycle.

**Cleanup:** Release all remaining resources.

### DBOOT-DRIVER-005 — Independent Resource Ownership

**Requirement:** Independent connections MUST NOT share native resources implicitly.

**Expected Outcome:** Releasing one connection does not unexpectedly invalidate another.

**Cleanup:** Release all test connections.

### DBOOT-DRIVER-006 — Capability Declaration

**Requirement:** Drivers MUST declare applicable baseline and supported optional capabilities.

**Expected Outcome:** Declarations match actual driver and environment support.

**Cleanup:** None.

### DBOOT-DRIVER-007 — Unsupported Capability

**Requirement:** Unsupported optional capabilities MUST NOT be silently simulated.

**Expected Outcome:** Requests fail with a documented unsupported-capability error.

**Cleanup:** None.

### DBOOT-DRIVER-008 — Native API Preservation

**Requirement:** Drivers MUST preserve access to documented native database functionality.

**Expected Outcome:** Applications can access native functionality without an incompatible artificial abstraction.

**Cleanup:** Release native resources.

### DBOOT-DRIVER-009 — Native Error Preservation

**Requirement:** Drivers MUST preserve useful native error information where available.

**Expected Outcome:** Native causes and codes remain accessible through the SDK error contract without leaking secrets.

**Cleanup:** None.
