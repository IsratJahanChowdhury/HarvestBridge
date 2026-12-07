# Testing

Run workspace checks:

```text
npm run typecheck
npm run test
npm run prisma:validate
npm run build
```

Use a separate PostgreSQL test database for integration and concurrency tests.
Never use destructive reset commands against the user's development database.

The first test suite covers authentication DTO normalization and validation.
Database-backed tests should use isolated fixture data and the migration/seed
commands only in a test database.
