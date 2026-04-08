# Tech n Rescue — Asset Intake & Repair Tracker

A full-stack web application for **nonprofit and volunteer tech repair programs**. Track donated devices from **intake** through **repair** (notes, parts, assignments) to **final distribution** to people in need— with role-based access for admins, volunteers, and intake staff.

This project is meant to live in a **public** GitHub repository (portfolio / reference implementation). Before you push, read [Public repo checklist](#public-repo-checklist).

---

## Table of contents

- [Public repo checklist](#public-repo-checklist)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Requirements](#requirements)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Database & seeding](#database--seeding)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Roles & permissions](#roles--permissions)
- [API reference](#api-reference)
- [Production deployment](#production-deployment)
- [Troubleshooting](#troubleshooting)
- [Push to GitHub](#push-to-github)
- [License](#license)

---

## Public repo checklist

Because the repo is **public**, treat it like open source:

| Do | Why |
| -- | --- |
| Keep **`.env` out of git** (only `.env.example` with placeholders) | Secrets must never be in the history |
| Never commit real **database URLs**, **API keys**, or **production passwords** | Anyone can read them |
| Use **strong `AUTH_SECRET`** and unique passwords in every deployed environment | Demo seed passwords are for **local dev only** |
| Review **`git status`** before `git push` | Accidental file adds happen |
| Add a **`LICENSE`** file if you want others to know how they may use the code | Clarity for visitors and employers |

If you ever commit a secret, rotate it immediately and consider [GitHub’s guidance on removing sensitive data](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).

---

## Features

| Area | What you get |
| ---- | ------------ |
| **Intake** | Record device type, brand, model, serial, condition, donor info, and intake notes |
| **Workflow** | Seven statuses: Received → Diagnosing → Repairing → Waiting on Parts → Ready → Distributed / Recycled |
| **Repair** | Repair notes (who/when), parts used (name, qty, cost), assign devices to volunteers |
| **Distribution** | Log recipient type, name, date, notes; device status updates to **Distributed** |
| **Dashboard** | Totals, counts by status, items assigned to you, ready-for-distribution count, recently updated devices |
| **Admin** | User management (create users, change roles), full device delete |

Authentication uses **email + password** (NextAuth credentials). App routes are protected by middleware; API routes return **JSON 401** when unauthenticated (no HTML redirect on API calls).

---

## Tech stack

| Layer | Choice |
| ----- | ------ |
| Framework | [Next.js](https://nextjs.org/) 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Database | PostgreSQL |
| ORM | [Prisma](https://www.prisma.io/) |
| Auth | [NextAuth.js](https://next-auth.js.org/) v5 (beta), JWT sessions |
| Validation | Zod |
| UX | Sonner toasts, loading/empty states |

---

## Requirements

- **Node.js** 20.x or newer (LTS recommended)
- **PostgreSQL** 14+ (local install, Docker, or a hosted provider)
- **npm** (ships with Node)

---

## Getting started

Clone the repository and enter the project directory:

```bash
git clone <your-repo-url>.git
cd tech-n-rescue-asset-tracker
```

Install dependencies:

```bash
npm install
```

Create your environment file from the example:

```bash
cp .env.example .env
```

Edit `.env` (see [Environment variables](#environment-variables)), then apply the schema and seed:

```bash
npx prisma db push
npm run db:seed
```

Start the development server:

```bash
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)**. Use **Staff login** and sign in with a [seeded account](#seeded-demo-accounts).

---

## Environment variables

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `DATABASE_URL` | Yes | PostgreSQL connection string, e.g. `postgresql://USER:PASSWORD@localhost:5432/tech_n_rescue?schema=public` |
| `AUTH_SECRET` | Yes (prod) | Secret for signing sessions. Generate e.g. with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Recommended | Public URL of the app (e.g. `http://localhost:3000` locally, your domain in production) |

Copy from `.env.example` and **never commit** real secrets (`.env` is gitignored).

---

## Database & seeding

**Apply schema** (choose one):

```bash
# Quick sync (good for local dev / solo work)
npx prisma db push

# Or create a migration (better for teams / production history)
npx prisma migrate dev --name init
```

**Seed demo data** (resets sample devices and creates users):

```bash
npm run db:seed
```

### Seeded demo accounts

All seeded users share the same password for local demos: **`ChangeMe!123`** — change this before any real deployment.

| Role | Email |
| ---- | ----- |
| Admin | `admin@technrescue.local` |
| Volunteer | `volunteer@technrescue.local` |
| Intake staff | `intake@technrescue.local` |

---

## Scripts

| Command | Description |
| ------- | ----------- |
| `npm run dev` | Start Next.js in development mode |
| `npm run build` | Production build |
| `npm run start` | Run production server (after `build`) |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | `prisma generate` |
| `npm run db:push` | `prisma db push` |
| `npm run db:migrate` | `prisma migrate dev` |
| `npm run db:seed` | Run `prisma/seed.ts` |

---

## Project structure

```
tech-n-rescue-asset-tracker/
├── app/                    # App Router: pages + layouts
│   ├── (app)/              # Authenticated shell (dashboard, devices, …)
│   ├── api/                # Route handlers (REST-style JSON APIs)
│   ├── login/
│   └── page.tsx            # Public landing
├── components/             # UI: layout, devices, admin, auth
├── lib/                    # Prisma client, RBAC, Zod schemas, data helpers
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── types/                  # TypeScript augmentations (e.g. NextAuth session)
├── auth.ts                 # NextAuth configuration
├── middleware.ts           # Route protection
└── README.md
```

---

## Roles & permissions

| Capability | Admin | Volunteer | Intake staff |
| ---------- | ----- | --------- | ------------ |
| Create devices (intake) | Yes | No | Yes |
| Edit devices | Yes | Yes | Yes |
| Delete devices | Yes | No | No |
| Repair notes & parts | Yes | Yes | No |
| Assign repairs | Yes | Yes | No |
| Log distributions | Yes | Yes | No |
| User management | Yes | No | No |

Rules live in `lib/rbac.ts` and are enforced in API handlers—adjust to match your org.

---

## API reference

| Method | Path | Purpose |
| ------ | ---- | ------- |
| `GET`, `POST` | `/api/devices` | List devices (optional `?status=`), create device |
| `GET`, `PATCH`, `DELETE` | `/api/devices/[id]` | Read, update, delete device |
| `POST` | `/api/devices/[id]/repair-notes` | Add repair note |
| `PATCH` | `/api/devices/[id]/assign` | Set `assignedToId` (or unassign) |
| `POST` | `/api/devices/[id]/parts` | Record part usage |
| `GET`, `POST` | `/api/distributions` | List distributions; log handoff (sets status **Distributed**) |
| `GET` | `/api/dashboard/stats` | Dashboard aggregates |
| `GET`, `POST` | `/api/admin/users` | List / create users (admin) |
| `PATCH` | `/api/admin/users/[id]` | Change user role (admin) |
| `GET` | `/api/users` | Users for assignment picker |

Auth routes: `/api/auth/*` (NextAuth).

---

## Production deployment

1. Set a strong **`AUTH_SECRET`** and a production **`DATABASE_URL`**.
2. Run **`npm run build`** and **`npm run start`** (or deploy on Vercel / Node hosting with the same env vars).
3. Prefer **`prisma migrate deploy`** once you commit migrations, instead of `db push`, for repeatable releases.
4. Remove or replace seed data; force password resets for any demo accounts.

Hosted PostgreSQL options include Neon, Supabase, Railway, AWS RDS, etc.

---

## Troubleshooting

| Issue | What to try |
| ----- | ----------- |
| `Environment variable not found: DATABASE_URL` | Ensure `.env` exists in the project root and contains `DATABASE_URL`. |
| Prisma client out of date | Run `npm run db:generate` after pulling schema changes. |
| Login always fails | Confirm DB is migrated/seeded; check email/password; verify `AUTH_SECRET` is set and stable (changing it invalidates sessions). |
| Build warnings about lockfiles | If you have multiple `package-lock.json` files up the directory tree, open the project from `tech-n-rescue-asset-tracker` only or set `turbopack.root` in `next.config.ts` (already set to `process.cwd()`). |

---

## Push to GitHub

If this folder is already a git repository with commits:

1. **Create an empty repository** on GitHub (no README/license if you are importing existing code):  
   [github.com/new](https://github.com/new)

2. **Add the remote and push** (replace `YOUR_USERNAME` and `YOUR_REPO`):

   ```bash
   cd tech-n-rescue-asset-tracker
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git branch -M main
   git push -u origin main
   ```

   SSH:

   ```bash
   git remote add origin git@github.com:YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

3. If GitHub shows an empty repo with quick-setup instructions, use the **“push an existing repository”** block—same commands as above.

With [GitHub CLI](https://cli.github.com/) (`gh`) installed and logged in (`gh auth login`), create a **public** repo and push in one step:

```bash
gh repo create tech-n-rescue-asset-tracker --public --source=. --remote=origin --push
```

---

## License

[MIT](LICENSE) — permissive license, common for public portfolio projects. Update the copyright line in `LICENSE` if you want your name or organization there.

---

**Tech n Rescue** — *From donation to distribution, keep every device accountable.*
