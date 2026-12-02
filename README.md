# Rwanda Noble Tours

Marketing site for Rwanda Noble Tours with a built-in admin console.

- **Frontend** — React 19 + Vite + Tailwind CSS
- **Backend** — Express 5 + Prisma + PostgreSQL (`server/`)
- **Admin console** — lazy-loaded at `/admin`, protected by an httpOnly cookie session

---

## Repository layout

```
.
├── src/                 # Frontend
│   ├── App.jsx          # Public routes + lazy admin routes
│   ├── admin/           # Admin console (auth, layout, pages)
│   ├── pages/           # Public pages
│   └── components/      # Shared public components
├── server/              # Express API
│   ├── prisma/          # Schema + seed data
│   └── src/             # Routes, middleware, utilities
├── .env                 # Frontend env (VITE_*)
└── server/.env          # Backend env (database, auth, SMTP, Cloudinary)
```

---

## Prerequisites

- Node.js ≥ 20
- npm ≥ 9
- PostgreSQL running locally (or a hosted connection string)

---

## 1. Backend

```bash
cd server
npm install
cp .env.example .env      # Windows: copy .env.example .env
```

Edit `server/.env` and set at minimum:

| Variable | Notes |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Long random string |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Credentials seeded for the admin console |

Create the schema and seed data:

```bash
npx prisma db push        # or: npm run db:migrate
npm run db:seed
npm start                 # http://localhost:4000
```

Useful scripts: `npm run dev` (nodemon), `npm run db:studio`, `npm run db:seed`.

Health check: `GET http://localhost:4000/api/health`

## 2. Frontend

From the repository root:

```bash
npm install
```

Create `.env`:

```bash
VITE_API_URL=http://localhost:4000
```

```bash
npm run dev               # http://localhost:5173
```

## 3. Admin console

Open **http://localhost:5173/admin** and sign in with the `ADMIN_EMAIL` /
`ADMIN_PASSWORD` values from `server/.env`.

| Route | Purpose |
|---|---|
| `/admin` | Dashboard — pending bookings, active listings, unread messages |
| `/admin/listings` | Create, edit, activate and delete listings (choose the public service page, upload cover/gallery images) |
| `/admin/bookings` | Filter bookings, change status, add an internal note, delete a booking |
| `/admin/messages` | Read/mark/delete contact-form messages |
| `/admin/settings` | Change password, log out |
| `/admin/forgot-password` | Request a reset link |
| `/admin/reset-password` | Set a new password from the emailed link |

Notes:

- Auth uses an httpOnly cookie (`COOKIE_NAME`, default `nobe_session`), so the
  frontend must call the API with credentials and the API must list
  `FRONTEND_URL` in CORS.
- With `SMTP_HOST` empty, outgoing email (including password-reset links) is
  printed to the **server console** instead of being sent.
- Image uploads use Cloudinary. If `CLOUDINARY_*` is not configured, the admin
  listing form still accepts pasted image URLs. There is no local upload folder
  to copy between machines.
- The database is rebuilt from `server/prisma/schema.prisma` and
  `server/prisma/seed.js`. The seed creates the admin account, 51 trips and 3
  hotels, so a fresh clone does not need a database dump.
- Each listing has a **Service page** field (`tours`, `hotels`, `car-rentals`,
  `airport-transfers`, `taxi`, `visa`). The public routes `/services/:slug` show
  only the active listings assigned to that service, with their cover and
  gallery images. Older listings without a service fall back to their type.

---

## Production build

```bash
npm run build             # outputs to dist/
```

Serve `dist/` with any static host and run the API behind the same domain or a
configured CORS origin. Set `FRONTEND_URL` on the server to the deployed site
origin.

## Deploying to Vercel

The repository is configured for a single Vercel project: Vite serves the
frontend, and `api/[...path].js` runs the Express API as a Vercel Function.
Vercel supplies the public `*.vercel.app` URL; no custom domain is required.

The API still requires a hosted PostgreSQL database. For a free preview, create
a database on a provider such as Neon and use its pooled connection string.
Then:

1. Import `Bazatohalemouard/Rwandanoblestours` into Vercel using the repository root.
   The Vercel configuration installs both the frontend and server dependencies.
2. Add these environment variables in the Vercel project settings:
   - `DATABASE_URL` — the hosted PostgreSQL connection string.
   - `JWT_SECRET` — a long, unique random secret.
   - `FRONTEND_URL` — the exact deployed Vercel origin, such as
     `https://your-project.vercel.app`.
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD` — the initial admin account values
     used by the seed script.
3. Configure the same database URL and admin values in your local
   `server/.env`, then initialize the database once from the repository root:

   ```bash
   npm --prefix server run db:push
   npm --prefix server run db:seed
   ```

4. Redeploy after setting the Vercel environment variables. Leave
   `VITE_API_URL` unset: the frontend calls the API on the same Vercel origin.

Set `SMTP_*` values if you want emails delivered, and `CLOUDINARY_*` values if
you want image uploads. Without them, the existing development behavior is
retained (emails are logged and image URLs can be entered manually). Keep all
secrets out of Git and do not reuse the environment values from another site.

---

## Tech stack

| Tool | Purpose |
|---|---|
| React 19 | UI framework |
| React Router 7 | Routing (lazy admin chunks) |
| Vite | Dev server & bundler |
| Tailwind CSS v3 | Styling |
| axios | API client |
| Express 5 | API server |
| Prisma | ORM & migrations |
| PostgreSQL | Database |
| JWT + bcrypt | Admin sessions & password hashing |
