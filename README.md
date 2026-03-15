# Express Hybrid Auth Starter Kit

Reusable Express starter project for **dual-token + session hybrid authentication** with:

- Access token (short-lived JWT)
- Refresh token (long-lived JWT in HttpOnly cookie)
- Session tracking and token rotation
- Reuse detection and family-wide session revocation
- Modular folder layout for production-ready scaling

## Why This Kit Exists

A lot of APIs either use only JWT or only sessions. In real-world apps, a hybrid approach gives better control:

- JWT access token keeps API calls stateless and fast.
- Session-backed refresh token allows revocation and rotation.
- Cookie-based refresh flow reduces token exposure in frontend JS.

This kit gives you a reusable baseline so every new project does not have to re-implement auth fundamentals.

## Folder Structure

```txt
express-hybrid-auth-starter-kit/
  .env.example
  package.json
  README.md
  src/
    app.js
    server.js
    config/
      env.js
      token.config.js
      cookie.config.js
    constants/
      auth.constants.js
      index.js
    lib/
      logger.js
      datastore/
        memory.store.js
    middleware/
      authenticate.js
      error.middleware.js
      not-found.middleware.js
    modules/
      auth/
        auth.controller.js
        auth.routes.js
        auth.service.js
        auth.validation.js
      sessions/
        session.repository.js
        session.service.js
      users/
        users.service.js
    routes/
      health.routes.js
      index.js
    utils/
      ApiError.js
      ApiResponse.js
      async-handler.js
      crypto.js
      jwt.js
      request-meta.js
```

## What Each Part Does (In Depth)

### `src/config/env.js`
- Loads environment variables.
- Validates required secrets.
- Centralizes runtime flags (`NODE_ENV`, `PORT`, token durations, cookie names).
- Prevents hidden config bugs by failing fast on startup.

### `src/config/token.config.js`
- Parses token durations such as `15m` and `7d`.
- Exposes both raw duration strings and millisecond values.
- Keeps token expiry logic reusable and consistent everywhere.

### `src/config/cookie.config.js`
- Defines shared secure cookie defaults.
- Exposes cookie names as constants.
- Builds cookie options for access/refresh/clear flows.
- Keeps auth route code clean and consistent.

### `src/constants/*`
- Shared enums and constants (`TOKEN_TYPE`, `ROLE`).
- Prevents typo-prone string literals across modules.

### `src/lib/datastore/memory.store.js`
- In-memory storage for demo/starter usage.
- Keeps the starter runnable with zero database setup.
- Easy to replace with Postgres/Redis/Mongo adapters.

### `src/modules/users/users.service.js`
- User creation and lookups.
- Encapsulates storage rules (e.g., unique email enforcement).

### `src/modules/sessions/session.repository.js`
- Session persistence abstraction.
- Handles session create/find/update queries.
- Designed so you can swap memory maps with real DB calls without changing auth logic.

### `src/modules/sessions/session.service.js`
- Session domain logic:
  - hash refresh token before storage
  - mark token as used
  - revoke by session, family, or user
  - compare incoming refresh token against stored hash

### `src/modules/auth/auth.service.js`
- Main hybrid auth workflow:
  - register/login token issuing
  - refresh token rotation
  - token reuse detection
  - session-family revocation on suspicious reuse
- Keeps controllers thin and reusable.

### `src/modules/auth/auth.validation.js`
- `zod` schemas for incoming payloads.
- Prevents malformed input from entering business logic.

### `src/modules/auth/auth.controller.js`
- HTTP glue layer:
  - validates input
  - sets/clears auth cookies
  - formats API responses
  - passes request metadata to services

### `src/modules/auth/auth.routes.js`
- Auth endpoint registration.
- Uses `asyncHandler` and `authenticate` middleware.

### `src/middleware/authenticate.js`
- Validates access token from Bearer header or access cookie.
- Attaches `req.auth` with user/session context for downstream handlers.

### `src/middleware/error.middleware.js`
- Unified error response shape.
- Keeps errors predictable for frontend integration.

### `src/utils/*`
- Small reusable primitives:
  - custom errors
  - standard API responses
  - JWT sign/verify
  - hashing helpers
  - async wrapper
  - request metadata extraction

### `src/app.js` and `src/server.js`
- `app.js` composes middlewares and routes.
- `server.js` starts the listener and keeps startup logic isolated.

## Auth Flow Summary

1. **Register/Login**
- User credentials are validated.
- Access token and refresh token are generated.
- Refresh token is hashed and stored in a session record.
- Refresh token cookie is set (`HttpOnly`, `SameSite`, `Secure` in prod).

2. **Authenticated API Calls**
- Client sends access token via `Authorization: Bearer ...`.
- `authenticate` middleware verifies token and adds `req.auth`.

3. **Refresh**
- Client calls `/api/v1/auth/refresh` with refresh cookie.
- System validates token + session + hash.
- Old session is marked used.
- New session + token pair are issued.
- Reuse detection revokes entire session family.

4. **Logout**
- Current session or all user sessions are revoked.
- Cookies are cleared.

## API Endpoints

Base path: `/api/v1`

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout` (requires access token)
- `POST /auth/logout/all` (requires access token)
- `GET /auth/me` (requires access token)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create your env file:
```bash
cp sample.env .env
```

`sample.env` and `.env.example` contain the same starter configuration so teams can use either naming convention.

3. Run in development:
```bash
npm run dev
```

## Small Usage Example

### Register
```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"dev@example.com","username":"dev","password":"StrongPass123"}'
```

### Login
```bash
curl -i -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"dev@example.com","password":"StrongPass123"}'
```

### Refresh
```bash
curl -i -X POST http://localhost:4000/api/v1/auth/refresh \
  --cookie "refresh_token=<your_refresh_token_cookie_value>"
```

### Protected Route
```bash
curl -X GET http://localhost:4000/api/v1/auth/me \
  -H "Authorization: Bearer <access_token>"
```

## Production Upgrade Notes

To move this starter to production scale:

- Replace memory store with real DB repositories.
- Add DB migration and schema versioning.
- Add rate limiting and login attempt throttling.
- Add audit logs for refresh/logout/reuse events.
- Add email verification and password reset flows.
- Add tests (unit + integration).

This scaffold is designed so those additions are incremental, not a rewrite.
