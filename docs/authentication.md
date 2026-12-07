# Authentication and authorization

## Public flows

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`

Public registration supports the operational roles, excluding administrator.
Passwords are hashed with bcrypt using a cost factor of 12. Access tokens are
short-lived JWTs; refresh tokens are signed JWTs whose SHA-256 hashes are stored
in PostgreSQL and revoked/rotated on use.

The refresh token is delivered as an HTTP-only, strict-same-site cookie. It is
not included in API response bodies. Logout revokes the presented refresh token;
an authenticated logout without a refresh cookie revokes all that user's refresh
tokens.

## Roles

The system supports administrator, farmer, buyer, cooperative, coordinator,
transport operator, driver, and storage operator roles. A user may have multiple
roles and role assignments are stored independently from account identity.

## Authorization

The API authentication middleware verifies the access JWT and reloads the user's
active status and current roles from PostgreSQL. The role authorization
middleware then applies allowed roles to the route.

Frontend route hiding is not an authorization boundary. Administrative user,
role, organization, and membership operations require administrator or explicitly
approved organization/cooperative roles in the API.

## Environment secrets

Set `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` to separate random values of at
least 32 characters. Set PostgreSQL credentials only in `.env` or deployment
environment configuration. Never commit real secrets.

## Sensitive endpoint controls

Registration, login, and refresh endpoints use rate limiting. Security errors
use stable public codes and avoid leaking whether an email exists.
