# DBoot Specification

The DBoot Specification defines the shared behavior and contracts
implemented by every DBoot SDK.

It is independent of programming languages, runtimes and frameworks.

## Structure

- `core/` — Shared system behavior and lifecycle contracts.
- `drivers/` — Database driver contracts and capability definitions.

## Compatibility

Every SDK implementation must follow this specification.

Language-specific APIs may be idiomatic, but their behavior must
remain compatible with the shared contracts.

## Principles

- Language-independent contracts.
- Native database capabilities.
- Explicit lifecycle behavior.
- Predictable configuration.
- Consistent errors and observability.
- No framework dependency.
