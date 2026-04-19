# Aikyam Project — Community Portal (v1)

The original Node.js/Express backend for the **AIKYAM USA** Telugu community organization website. This version adds a secure authentication layer (JWT + bcrypt) on top of the existing static Aikyam website, served from a local path.

> **Note:** This is the v1 monolith. The project has since been rebuilt as a full Next.js app in the `aikyam-nextjs` repository.

## Features

- **Express REST API** — Secure `/api/auth` endpoints for registration, login, and token verification.
- **JWT Authentication** — Stateless JSON Web Tokens signed with a secret; tokens expire in 7 days (configurable).
- **bcrypt Password Hashing** — Passwords hashed with configurable salt rounds (default: 12).
- **SQLite Database** — Lightweight file-based database (`data/aikyam.db`) via `sql.js`.
- **Rate Limiting** — Auth endpoints limited to 20 requests per 15 minutes using `express-rate-limit`.
- **Security Headers** — `helmet` with a strict Content Security Policy.
- **Vanilla JS Frontend** — Login, register, and dashboard pages without any framework.
- **Static Site Serving** — Serves the original Aikyam website as static files alongside the API.
- **Timing-Safe Login** — Runs `bcrypt.compare` even for non-existent users to prevent email enumeration attacks.

## Project Structure

```
aikyam-project/
├── server/
│   ├── index.js                 # Express app: middleware, routes, static serving
│   ├── config/
│   │   └── db.js                # sql.js SQLite setup and schema initialization
│   ├── controllers/
│   │   └── authController.js    # register(), login(), verify() handlers
│   ├── middleware/
│   │   └── auth.js              # JWT verification middleware
│   ├── models/
│   │   └── User.js              # User model: findByEmail, findById, create, updateLastLogin
│   └── routes/
│       └── auth.js              # /register, /login, /verify routes with express-validator
├── client/
│   ├── index.html               # Login page
│   ├── register.html            # Registration page
│   ├── dashboard.html           # Member dashboard (protected)
│   ├── css/
│   │   ├── variables.css        # CSS custom properties
│   │   ├── base.css             # Global styles
│   │   └── auth.css             # Auth form styles
│   └── js/
│       ├── api.js               # Fetch wrapper with JWT Bearer token handling
│       ├── login.js             # Login form logic
│       ├── register.js          # Registration form logic
│       ├── validate.js          # Client-side validation helpers
│       └── dashboard.js         # Dashboard: verify token, display user info
├── data/
│   └── aikyam.db                # SQLite database (auto-created on first run)
├── package.json
├── .env.example
└── .gitignore
```

## API Endpoints

### `POST /api/auth/register`
Create a new user account.

**Request body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "display_name": "Full Name"
}
```

**Response (201):**
```json
{
  "token": "<jwt>",
  "user": { "id": 1, "email": "...", "display_name": "...", "role": "member" }
}
```

### `POST /api/auth/login`
Authenticate and receive a JWT.

**Request body:**
```json
{ "email": "user@example.com", "password": "securePassword123" }
```

### `GET /api/auth/verify`
Verify a JWT token. Requires `Authorization: Bearer <token>` header.

**Response (200):**
```json
{ "user": { "id": 1, "email": "...", "display_name": "...", "role": "member" } }
```

## Database Schema

```sql
CREATE TABLE users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT    UNIQUE NOT NULL,
  password_hash TEXT    NOT NULL,
  display_name  TEXT    NOT NULL DEFAULT '',
  role          TEXT    NOT NULL DEFAULT 'member',
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  last_login    TEXT
);
```

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env`:

```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12
```

### 3. Run

```bash
# Development (auto-restart on change)
npm run dev

# Production
npm start
```

The server starts at [http://localhost:3000](http://localhost:3000).

## Security

- Passwords are never stored in plaintext — only bcrypt hashes.
- JWT tokens are verified on every protected request via the `auth` middleware.
- Auth endpoints are rate-limited to prevent brute-force attacks.
- `helmet` sets security headers including a strict CSP.
- Timing-safe comparison prevents email enumeration via response time differences.
- CORS is restricted to the same origin.

## Scripts

```bash
npm start    # Start with node
npm run dev  # Start with nodemon (auto-reload)
```

## Dependencies

| Package | Purpose |
|---|---|
| `express` | HTTP server and routing |
| `helmet` | Security headers + CSP |
| `cors` | Cross-origin resource sharing |
| `express-rate-limit` | Rate limiting on auth routes |
| `express-validator` | Input validation |
| `bcryptjs` | Password hashing |
| `jsonwebtoken` | JWT creation and verification |
| `sql.js` | SQLite database (pure JS) |
| `dotenv` | Environment variable loading |
