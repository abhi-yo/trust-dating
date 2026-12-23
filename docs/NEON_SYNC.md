# Optional Neon sync backend

DateTrust stores conversations, profiles, and insights in local SQLite by default. Optional Neon sync is implemented and off until you turn it on in Settings.

The desktop app never stores a Postgres password or `DATABASE_URL`. It talks to a small HTTPS backend, and that backend is the only process that connects to Neon.

We recommend [Neon](https://neon.tech) for this optional hosted database.

## What sync does

When **Sync with Neon** is enabled and a backend URL plus sync key are set, DateTrust can:

- Upload local conversations, user profile, and dating insights
- Download the same records on another machine
- Restore data after a reinstall

If the backend is unreachable, the app keeps working from local SQLite and shows a non-blocking error in Settings.

## 1. Create a Neon project

1. Sign in at [https://neon.tech](https://neon.tech) and create a project.
2. Copy the **pooled** connection string for the app backend. It looks like:
   `postgresql://USER:PASSWORD@HOST/DB?sslmode=require`
3. Keep a **direct** (non-pooler) connection string for migrations if you prefer. Either works for the SQL in this repo.

Do not put this connection string in the Electron app.

## 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

Set `DATABASE_URL` in `backend/.env` only.

```bash
npm install
npm run build
npm run migrate
npm start
```

The API listens on `PORT` (default `8787`):

- `GET /health`
- `POST /v1/register` creates a sync key
- `POST /v1/login` checks a sync key
- `GET /v1/sync` and `PUT /v1/sync` read and write conversations, profiles, and insights

## 3. Deploy the backend

Deploy `backend/` to any Node host that can set environment variables, for example a small VPS, Render, Fly.io, or another HTTPS service.

Required:

- Node.js 18+
- `DATABASE_URL` pointing at your Neon database
- HTTPS in front of the process

After deploy, open `https://your-backend.example/health` and confirm `{ "ok": true }`.

## 4. Point the desktop app at the backend

1. Start DateTrust as usual. No extra env vars are required.
2. Open **Settings**.
3. Under **Sync with Neon**, enter the backend URL.
4. Click **Create sync key**, or paste an existing key and click **Sign in with sync key**.
5. Use **Sync now** or **Restore from Neon** when you want a manual transfer.

Leave the checkbox off to keep the original local-only behavior.

## Schema

Migrations live in `backend/migrations/`. They create:

- `sync_accounts`
- `conversations`
- `user_profiles`
- `dating_insights`

These match the local SQLite tables used by `src/database/index.ts`.
