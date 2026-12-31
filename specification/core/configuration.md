# Configuration

## 1. Sources

DBoot configuration MAY be provided through:

- Direct configuration objects.
- Database connection URLs.
- Runtime environment variables.
- SDK-defined defaults.

SDKs MUST NOT require a specific environment-file loader.

Configuration-source resolution and precedence are SDK responsibilities.
The language-independent Core receives resolved connection definitions
and MUST NOT impose a universal environment or URL resolution strategy.


## 2. Connections

An application MAY define one or more named connections.

Names MUST be user-defined and unique within the registry.

DBoot MUST NOT reserve connection names.

## 3. Connection Configuration

A connection configuration identifies:

- Database engine.
- Connection settings.
- Optional driver settings.
- Optional lifecycle settings.
- Optional monitoring settings.

Native database options MUST remain driver-specific.

SDKs MUST support both connection URLs and structured
configuration objects where the database driver supports them.

## 4. Resolution and Precedence

Each SDK MUST define deterministic configuration resolution.

When multiple configuration sources provide the same setting,
the SDK MUST apply a documented precedence rule.

SDKs SHOULD support this general precedence:

1. SDK defaults.
2. Runtime environment values.
3. Explicit connection configuration.

When a URL and structured options are combined, the SDK MUST
define how URL values and explicit options are resolved.

Configuration resolution MUST NOT silently discard conflicting
or invalid values.

## 5. Environment Variables

The core specification does not prescribe a universal environment
variable naming convention.

Each SDK MUST document its environment variable strategy.

SDKs MUST read environment variables from their host runtime
without requiring a particular environment-file loader.

## 6. Configuration Ownership

An SDK MUST isolate registered configuration from unexpected
external mutation.

Configuration normalization and validation MUST happen before
a connection becomes available in the registry.

SDKs MUST maintain ownership of the registered configuration.

SDKs MUST prevent mutations made to the original configuration
object after registration from changing the registered configuration.

Before passing configuration to a driver, an SDK MUST provide
an independent copy of supported mutable configuration data.
Driver mutations to that copy MUST NOT affect registered
configuration or subsequent connection attempts.

### 6.1 Copy Semantics

SDKs SHOULD support recursive copying of common configuration
data structures, including:

- Plain objects and arrays.
- Date and regular expression values.
- Maps and sets.
- Array buffers and typed array views.
- Circular references and shared references.

Functions MUST remain callable and MUST NOT be discarded during
configuration copying.

Values that cannot be safely copied, including opaque native
objects and custom class instances, MAY retain their original
references.

SDKs MUST document which value types are copied and which retain
their references.

Drivers MUST treat reference-preserved opaque configuration
values as read-only and MUST NOT mutate them.

Applications SHOULD avoid mutating reference-preserved values
while their connections are registered or active.

## 7. Security

Credentials and sensitive configuration MUST be excluded from
logs, errors, diagnostics and public registry information.

SDKs SHOULD provide a safe representation of configuration
for inspection without exposing secrets.
