# @dboot/mongodb

MongoDB driver for DBoot.

## Installation

```bash
npm install @dboot/core @dboot/mongodb
```

## Usage

```ts
import { createMongoDBDriver } from "@dboot/mongodb";

const driver = createMongoDBDriver({ uri: process.env.DATABASE_URL });
```

Uses the native `mongodb` client.

## Requirements

Node.js >= 22

## License

Apache-2.0
