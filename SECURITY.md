# Security Policy

## Supported Versions

DBoot is currently in early development (`0.1.0`).

Security fixes are applied to the latest development version. No stable release or long-term support policy is currently established.

## Reporting a Vulnerability

Please do not report security vulnerabilities through public GitHub issues.

Instead, use GitHub's private vulnerability reporting feature if it is enabled for this repository.

If private reporting is unavailable, contact the repository maintainers privately through GitHub.

When reporting a vulnerability, include:

- A description of the issue.
- The affected package and version or commit.
- Steps to reproduce the issue.
- Potential impact.
- Any suggested mitigation, if available.

Please avoid publicly disclosing the vulnerability until the maintainers have had a reasonable opportunity to investigate and address it.

## Security Practices

Contributors and users should:

- Never commit passwords, tokens, private keys, or production credentials.
- Use environment variables or dedicated secret-management systems.
- Avoid exposing sensitive configuration in logs.
- Keep database client dependencies updated.
- Validate configuration before establishing connections.
- Review changes affecting connection lifecycle, authentication, and error handling carefully.

## Scope

Security reports may concern:

- Core runtime and connection lifecycle.
- Database driver implementations.
- Configuration validation.
- Credential and secret handling.
- Logging and error reporting.
- Package distribution and integrity verification.

Thank you for helping keep DBoot and its users safe.