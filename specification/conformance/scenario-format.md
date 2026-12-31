# Conformance Scenario Format

## 1. Scenario Identity

Every conformance scenario MUST have a unique, stable identifier.

Identifiers MUST remain unchanged across compatible revisions
of the specification.

A removed identifier MUST NOT be silently reassigned to another
scenario.

## 2. Identifier Format

Use the following format:

`DBOOT-{CATEGORY}-{NUMBER}`

Categories:

- `CORE`
- `DRIVER`
- `SQL`
- `DOC`

Examples:

- `DBOOT-CORE-001`
- `DBOOT-DRIVER-001`
- `DBOOT-SQL-001`
- `DBOOT-DOC-001`

Numbers MUST use three digits and MUST be unique within
their category.

## 3. Scenario Definition

Every scenario MUST define:

- Identifier.
- Short title.
- Requirement.
- Preconditions, when applicable.
- Expected outcome.
- Cleanup requirements, when applicable.

## 4. Scenario Stability

Changing wording without changing expected behavior MUST NOT
require a new identifier.

A scenario requiring incompatible behavioral changes MUST
receive a new identifier.

The previous identifier MUST be marked as deprecated or removed
in the relevant specification revision.
