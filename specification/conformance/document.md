# Document Driver Conformance

These scenarios apply to document database drivers.

### DBOOT-DOC-001 — Baseline Document Operations

**Requirement:** Document drivers MUST support `document.operations`.

**Preconditions:** A configured document database and isolated test collection.

**Expected Outcome:** A document can be inserted and retrieved using the documented native API.

**Cleanup:** Remove test documents and release resources.

### DBOOT-DOC-002 — Document Updates

**Requirement:** Supported document update operations MUST follow native database semantics.

**Expected Outcome:** The updated document reflects the requested changes.

**Cleanup:** Remove test documents.

### DBOOT-DOC-003 — Document Deletion

**Requirement:** Supported document deletion operations MUST follow native database semantics.

**Expected Outcome:** Deleted documents are no longer returned by the corresponding retrieval operation.

**Cleanup:** Remove any remaining test documents.

### DBOOT-DOC-004 — Native Identifiers and Results

**Requirement:** Native document identifiers and useful result information MUST remain accessible.

**Expected Outcome:** The SDK preserves the documented native identifier and result behavior.

**Cleanup:** Remove test documents.

### DBOOT-DOC-005 — Aggregation

**Requirement:** Drivers declaring `document.aggregation` MUST support aggregation operations.

**Expected Outcome:** Valid pipelines execute successfully and invalid pipelines produce documented errors.

**Cleanup:** Remove test documents and release resources.

### DBOOT-DOC-006 — Native Sessions

**Requirement:** Drivers declaring `session.native` MUST preserve native session behavior.

**Expected Outcome:** Session-bound operations remain associated with the originating session.

**Cleanup:** End the session and release its resources.

### DBOOT-DOC-007 — Document Transactions

**Requirement:** Drivers declaring `transaction.basic` MUST follow native transaction semantics.

**Expected Outcome:** Transaction operations remain scoped to the originating native session and respect deployment prerequisites.

**Cleanup:** End the transaction and release session resources.

### DBOOT-DOC-008 — Unsupported Transactions

**Requirement:** Drivers without `transaction.basic` MUST reject transaction operations.

**Expected Outcome:** A documented unsupported-capability error is returned.

**Cleanup:** Release session resources if any were created.
