# Monitoring

DBoot separates connection lifecycle from connection health.

## 1. Health State

The shared health states are:

- `healthy`
- `unhealthy`
- `unknown`

Health MUST NOT replace or modify connection lifecycle state.

A connection's health MUST be considered `unknown` until an actual
health check has established its status.

A connected connection MUST NOT automatically be reported as healthy.

## 2. Health Checks

Active health verification is an optional driver capability:
`connection.health-check`.

A driver MUST declare this capability only when it can perform
a meaningful health check in the current environment.

An SDK MUST NOT claim active health verification when the selected
driver does not support the capability.

A health check MUST NOT silently modify application data.

The exact health-check operation MAY be database-specific.

## 3. Isolation

Health information MUST be maintained independently for each
registered connection.

A monitoring failure for one connection MUST NOT automatically
change the health state of unrelated connections.

## 4. Reporting

When health checks are supported, SDKs MUST provide a way to inspect
the latest known health state.

Where available, monitoring information SHOULD include:

- Check timestamp.
- Check duration.
- Failure information.
- Driver-specific diagnostic details.

If active health verification is unavailable or has not yet run,
the health state MUST remain `unknown`.

Sensitive configuration MUST NOT appear in monitoring output.

## 5. Lifecycle Separation

Connection lifecycle states are defined separately in the
Lifecycle specification.

A disconnected connection MAY report `unknown` health.

A failed connection MUST NOT be reported as healthy unless a
subsequent successful health check establishes that status.
