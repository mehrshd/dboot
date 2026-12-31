# Logging

DBoot provides built-in logging without requiring applications
to manually log routine database lifecycle events.

## 1. Default Behavior

SDKs MUST provide an internal console logging transport.

Logging MUST be enabled by default unless explicitly disabled
through configuration.

The default minimum log level SHOULD be `info`.

## 2. Configuration

Logging configuration MUST support:

- Enabled state.
- Minimum log level.
- Timestamp output.

SDKs MAY expose additional formatting and transport options.

## 3. Levels

The common log levels are:

- `debug`
- `info`
- `warn`
- `error`

SDKs MUST document how these levels map to their native
logging conventions.

## 4. Events

Implementations SHOULD report relevant events such as:

- Connection attempts.
- Successful connections.
- Disconnections.
- Retry attempts.
- Recovery.
- Health state changes.
- Query execution when supported.
- Transaction lifecycle.
- Resource cleanup failures.

## 5. Query Logging

Query logging MUST NOT expose parameter values by default.

The default query event SHOULD contain safe metadata such as
operation type, duration and connection name.

Logging raw query text MUST be explicitly configurable because
query text itself may contain sensitive information.

## 6. Security

Credentials, connection secrets, sensitive configuration and
query parameter values MUST NOT be exposed.

Sanitization MUST apply to all built-in transports.

## 7. Extensibility

Custom logging transports MAY be supported.

An external logging library MUST NOT be mandatory for core
logging functionality.

## Sensitive Diagnostic Data

The default logger MUST NOT print connection credentials,
connection strings, query parameter values, or native error causes.

Query logging MUST use safe metadata by default.

Native errors MAY be preserved for programmatic inspection,
but MUST NOT be serialized automatically by the logger.

Applications MUST explicitly opt in to any diagnostic output
that could contain sensitive information.
