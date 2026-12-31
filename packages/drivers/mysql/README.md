# @dboot/mysql

MySQL driver for DBoot.

## Installation

```bash
npm install @dboot/core @dboot/mysql
```

## Usage

```ts
import { createMySQLDriver } from "@dboot/mysql";

const driver = createMySQLDriver(process.env.DATABASE_URL!);
```

Uses the native `mysql2` client.

## Requirements

Node.js >= 22

## License

Apache-2.0
