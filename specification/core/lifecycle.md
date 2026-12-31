# Lifecycle

DBoot manages both instance and connection lifecycles.

## 1. Instance States

The shared DBoot instance states are:

- `created`
- `initializing`
- `ready`
- `shutting_down`
- `disposed`
- `failed`

An instance MUST NOT accept connection operations before reaching
the `ready` state.

A disposed instance MUST NOT be initialized or reused again.

## 2. Instance Transitions

The normal initialization flow is:

`created` -> `initializing` -> `ready`

Initialization failure MUST result in `failed` after applicable
partial resources have been cleaned up.

Shutdown MUST transition an active instance to `shutting_down`
before releasing its resources.

The instance MUST transition to `disposed` only after all resources
owned by the instance have been successfully released.

If cleanup remains incomplete, the instance MUST transition to
`failed` and retain enough ownership information to allow a
subsequent shutdown attempt.

Repeated initialization and shutdown requests MUST have
deterministic behavior.

## 3. Connection States

The shared connection states are:

- `registered`
- `connecting`
- `connected`
- `disconnecting`
- `disconnected`
- `failed`

## 4. Connection Transitions

The normal lifecycle is:

`registered` -> `connecting` -> `connected`

`connected` -> `disconnecting` -> `disconnected`

A connection attempt MAY transition to `failed`.

A failed connection MAY be retried according to its configuration.

A disconnected connection MAY be connected again.

Implementations MUST NOT report `connected` before the driver
confirms successful establishment.

## 5. Rules

Each connection has an independent lifecycle.

Connection operations MUST be scoped to their target connection
unless an explicit instance-wide operation is requested.

A failed connection MUST NOT silently appear as healthy.

SDKs MUST define how partial initialization is cleaned up.

Driver-specific lifecycle behavior MUST remain documented.

## 6. Shutdown

Instance shutdown MUST attempt to release all resources owned
by the instance.

A failure during cleanup of one connection MUST NOT prevent
cleanup attempts for unrelated connections.

Shutdown MUST report cleanup failures to the caller.

A failed shutdown MAY be retried.

The SDK MUST document how remaining resources are tracked and
how subsequent shutdown attempts handle resources that were
already successfully released.

## 7. Failure Handling

A lifecycle operation MUST report its failure through the
SDK's documented error mechanism.

Implementations MUST preserve enough diagnostic information
to identify the failed operation without exposing secrets.

## 8. Connection Definition Lifetime

Connection definitions are registered when a DBoot instance is created.

The initial public API does not expose runtime registration or removal.

Disconnecting a connection releases its native resources but preserves
its registered definition. The connection MAY be connected again while
the instance remains ready.

Connection definitions remain registered until the instance is disposed.


## 9. Configuration Validation

During initialization, the SDK MUST validate every registered connection
definition before transitioning the instance to `ready`.

Validation MAY be synchronous or asynchronous. The SDK MUST validate definitions in its documented deterministic
connection-definition enumeration order and MUST stop at the first
validation failure. The SDK MUST document this ordering. Initialization MUST wait for each validation operation to complete before proceeding.

Validation MUST NOT establish physical database connections or allocate
long-lived native resources.

If any validation fails, initialization MUST fail, the instance MUST enter
the `failed` state, and the error MUST identify the affected connection
without exposing sensitive configuration.
