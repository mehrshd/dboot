# Terminology

The following terms have consistent meanings throughout the
DBoot Specification.

| Term | Meaning |
| --- | --- |
| DBoot instance | An independent context that manages registered connections. |
| SDK | A native implementation of the DBoot Specification for a language ecosystem. |
| Driver | A database-specific implementation used by an SDK. |
| Integration | An optional connection between an SDK and a framework. |
| Connection definition | Configuration describing a database connection. |
| Registered connection | A connection definition stored in the registry. |
| Native client | A database client library provided by an ecosystem. |
| Capability | A declared feature or operation supported by a driver. |
| Lifecycle | The managed state transitions of a connection or DBoot instance. |
| Health | The current usability status of a connection. |
| Native resource | A resource owned by a driver or native client. |
| Conformance | Compatibility with the required specification behavior. |

## Normative Language

The words below have specific meanings:

- **MUST**: An absolute requirement.
- **MUST NOT**: An absolute prohibition.
- **SHOULD**: A recommended requirement that may have justified exceptions.
- **SHOULD NOT**: A discouraged behavior that may have justified exceptions.
- **MAY**: An optional behavior.

These terms apply to SDK and driver implementations.
