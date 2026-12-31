# DBoot Conformance

## 1. Purpose

The Conformance Suite defines shared scenarios for verifying
that DBoot SDKs and drivers implement the DBoot Specification.

It is language-independent and framework-independent.

## 2. Test Model

The suite defines behavioral requirements and expected outcomes.

Each SDK MUST implement the scenarios using its native language
and testing ecosystem.

The specification does not mandate a particular test framework,
test runner or assertion library.

## 3. Test Categories

Conformance tests are divided into:

- Core: DBoot instance and registry behavior.
- Drivers: Common driver responsibilities.
- SQL: SQL-specific behavior.
- Document: Document database behavior.

Core tests MUST run for every SDK.

Driver tests MUST run for every driver implementation.

SQL and Document tests MUST run for every applicable driver.

## 4. Required and Conditional Tests

Required baseline capabilities MUST be declared and tested.

Optional capability tests MUST run only when the driver declares
the corresponding capability.

Environment-dependent capabilities MUST be tested in an environment
that satisfies their documented prerequisites.

An implementation MUST NOT claim support for a capability whose
required conformance scenarios fail.

## 5. Test Environment

Each test implementation MUST document its environment requirements.

Tests requiring a database MUST use an isolated test database
or an equivalent disposable environment.

Tests MUST NOT depend on production data.

Tests SHOULD clean up resources and data created during execution.

## 6. Reporting

A conformance report MUST identify:

- SDK name and version.
- SDK language and runtime.
- Specification version.
- Driver name and version, where applicable.
- Database engine and version, where applicable.
- Declared capabilities.
- Passed, failed and skipped scenarios.
- Environment-dependent limitations.

Skipped conditional tests MUST include a reason.

## 7. Scenario Identity and Reporting

Every scenario MUST follow the identifier and stability rules
defined in `scenario-format.md`.

Conformance results MUST use scenario identifiers.

Reports MUST follow the fields defined in `report-template.md`.
Implementations MAY use machine-readable report formats in
addition to the human-readable report.

## 8. Compatibility

The conformance suite MUST identify the specification version
against which its scenarios are defined.

An implementation MUST NOT claim conformance based only on
passing tests from an unrelated specification version.
