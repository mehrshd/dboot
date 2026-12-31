# @dboot/postgresql

PostgreSQL driver for DBoot.

## Installation

```bash
npm install @dboot/core @dboot/postgresql
```

## Usage

```ts
import { createPostgreSQLDriver } from "@dboot/postgresql";

const driver = createPostgreSQLDriver({ connectionString: process.env.DATABASE_URL });
```

Uses the native `pg` client.

## Requirements

Node.js >= 22

## License

Apache-2.0
