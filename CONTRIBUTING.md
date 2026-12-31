# Contributing to DBoot

Thank you for your interest in contributing to DBoot.

DBoot is designed as a language-independent database infrastructure with native SDKs and database-specific drivers.

Contributions should preserve the project's architectural boundaries and specification-driven design.

## Before Contributing

Before making changes:

1. Read the root README.
2. Review the relevant documents under `specification/`.
3. Understand the separation between Core, Drivers, and Framework Adapters.
4. Check existing issues and pull requests to avoid duplicate work.

For significant architectural changes, open a discussion or issue before implementation.

## Architectural Principles

Please follow these principles when contributing:

- Core must remain independent of database-specific clients.
- Core must not depend on application frameworks.
- Drivers must use their corresponding native database clients.
- SQL and document databases must retain their native semantics.
- Do not introduce an ORM, repository abstraction, or query builder into Core.
- Keep shared behavior defined by the language-independent specification.
- SDKs should expose idiomatic APIs for their target languages.
- Avoid unnecessary dependencies.

## Development Setup

Requirements:

- Node.js 22 or newer
- npm
- Git

Clone the repository and install dependencies:

```bash
git clone https://github.com/mehrshd/dboot.git
cd dboot
npm ci
```

## Development Workflow

Use focused branches for changes.

Recommended branch prefixes:

- `feat/` — New features
- `fix/` — Bug fixes
- `docs/` — Documentation
- `test/` — Test improvements
- `refactor/` — Internal restructuring
- `chore/` — Maintenance

Keep changes focused and avoid combining unrelated work in one pull request.

## Testing and Verification

Run the relevant checks before submitting a pull request.

```bash
npm run build

npm run test:core
npm run test:postgresql
npm run test:mysql
npm run test:mongodb

npm run typecheck:core
npm run typecheck:api
npm run typecheck:postgresql
npm run typecheck:mysql
npm run typecheck:mongodb

npm run verify:guard
npm run pack:check
```

Add tests whenever behavior changes.

Driver tests should not require a live database unless the test is explicitly designed as an integration test.

## Specification Changes

The specification is the source of truth for shared DBoot behavior.

If a change affects public contracts or expected behavior:

1. Update the relevant specification document.
2. Update the corresponding SDK or driver implementation.
3. Add or update tests.
4. Verify that existing implementations remain consistent.

Avoid introducing implementation-specific behavior into the shared specification unless it is intentionally part of the contract.

## Dependencies

Do not introduce a new external dependency without discussing its necessity first.

Prefer native platform APIs and existing dependencies when practical.

Database drivers may depend on their corresponding native database clients.

## Pull Requests

A good pull request should include:

- A clear description of the problem or motivation.
- A summary of the implementation.
- Relevant specification changes.
- Tests and verification results.
- Any compatibility or migration considerations.

Keep pull requests as small and reviewable as practical.

Do not include credentials, generated secrets, local environment files, or unrelated formatting changes.

## Code Style

- Use TypeScript types to make public contracts explicit.
- Prefer readable, maintainable implementations.
- Keep public APIs intentional and consistent.
- Avoid unnecessary abstractions.
- Handle errors explicitly.
- Preserve native database client behavior.

## License

By submitting a contribution, you agree that your contributions are provided under the project's Apache License 2.0.

You retain copyright ownership of your contributions.

No separate Contributor License Agreement (CLA) is currently required.

Thank you for contributing to DBoot.