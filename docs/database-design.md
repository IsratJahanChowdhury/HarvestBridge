# Initial database design

The Phase 2 identity migration introduces the first PostgreSQL entities:

- `User`
- `Role`
- `UserRole`
- `Organization`
- `OrganizationMembership`
- `RefreshToken`

## Relationships

- `User` has many `UserRole` records and many roles through that join entity.
- `Role` has many `UserRole` records.
- `Organization` has many active or historical memberships.
- `User` has many organization memberships.
- `RefreshToken` belongs to one user and stores only a SHA-256 token hash.

## Uniqueness and integrity

- User email is unique.
- Role names are unique.
- Each user/role pair is unique.
- Each user/organization pair is unique.
- Refresh-token hashes are unique.
- Cascade deletion removes dependent role assignments, memberships, and refresh
  tokens.

The schema deliberately stops at identity and organization foundations. Later
phases add farmer, buyer, crop, inventory, quotation, logistics, storage,
reservation, shipment, GPS, delivery, payment, receipt, dispute, and report
entities through reviewed migrations.
