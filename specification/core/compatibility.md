# Compatibility

## 1. Specification Versioning

The DBoot Specification has its own version, independent of SDK,
driver and integration release versions.

Specification versions MUST follow semantic versioning.

- MAJOR: Incompatible changes to normative contracts.
- MINOR: Backward-compatible additions.
- PATCH: Backward-compatible clarifications and corrections.

Each released specification MUST have a unique version.

## 2. Implementation Declaration

Every SDK MUST declare the specification version it targets.

Drivers and integrations MUST document the SDK and specification
versions they are compatible with.

An implementation MUST NOT claim conformance to a specification
version unless it satisfies that version's required behavior.

## 3. Compatibility Requirements

An implementation claiming conformance to a version MUST satisfy
all mandatory requirements of that version.

A newer implementation MAY support older specification versions
when compatibility is maintained and documented.

## 4. Extensions

SDKs and drivers MAY expose additional functionality.

Extensions MUST NOT change the meaning of shared contracts.

Database-specific functionality MUST remain distinguishable
from common capabilities.

## 5. Language Implementations

Each SDK MAY use idiomatic naming, types, error handling and
resource management patterns for its language.

The observable behavior defined by the specification MUST remain
consistent across implementations.

## 6. Framework Integrations

Framework integrations MUST NOT redefine SDK behavior.

They MAY adapt framework lifecycle events to the public SDK API.

## 7. Conformance

Conformance requirements and shared test scenarios are defined
in the Conformance specification.

An implementation MUST document any unsupported optional
capabilities and applicable limitations.
