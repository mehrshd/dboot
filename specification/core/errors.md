# Errors

DBoot defines consistent error categories and diagnostic behavior
across SDK implementations.

## 1. Categories

The common error categories are:

- `configuration`
- `driver`
- `connection`
- `lifecycle`
- `query`
- `transaction`
- `monitoring`
- `registry`

SDKs MAY define additional categories when required.

## 2. Common Error Information

A DBoot error MUST provide:

- A stable error code.
- A common error category.
- A human-readable message.

Where applicable, errors SHOULD also provide:

- The affected connection name.
- The failed operation.
- The original native error as a cause.
- A native error code.
- Whether retrying may be appropriate.

SDKs MAY expose additional structured diagnostic information.

## 3. Native Errors

Drivers MUST preserve useful native error information where possible.

Native errors MUST remain accessible without requiring applications
to parse human-readable error messages.

SDKs MUST document how native causes are exposed.

## 4. Stability

Error codes MUST be stable within their documented compatibility
contract.

Applications SHOULD be able to handle errors using codes and
categories rather than message text.

## 5. Security

Credentials, connection URLs containing secrets and sensitive
configuration MUST NOT appear in error messages or diagnostics.

Native errors MUST be sanitized when they may contain sensitive
information.

## 6. Failure Semantics

An error MUST describe the operation that failed without implying
a successful state transition.

An error MUST NOT claim that a transaction was rolled back or
a connection was closed unless that outcome is confirmed.

## Diagnostic Information and Sensitive Data

An SDK MAY preserve the original native error as a programmatic cause.

Preserving a cause MUST NOT imply that it is safe to print, serialize,
or expose in public error messages.

Public error messages MUST NOT contain credentials, connection strings,
query parameter values, or other sensitive configuration.

SDK logging MUST NOT serialize native error causes automatically.

Applications MAY inspect preserved native causes explicitly,
subject to the security behavior of the underlying database client.
