# Car-Go Backend — Project Documentation

## Overview

Car-Go Backend is a REST API server built with Node.js, Express 5, and TypeScript. It powers a car booking platform, handling authentication, car inventory, bookings, user management, image uploads, and AI-based car recommendations.

## Tech Stack

- **Runtime**: Node.js (ESM)
- **Framework**: Express 5
- **Language**: TypeScript (tsx for dev)
- **Database**: PostgreSQL via Prisma ORM
- **Auth**: JWT (jsonwebtoken) + bcrypt
- **Uploads**: Multer + Cloudinary
- **Recommendations**: FastAPI service integration
- **Package Manager**: pnpm

## Project Structure

```
backend/
├── src/
│   ├── controllers/     # Request handlers (auth, cars, bookings, users, recommendations, manageCar)
│   ├── routes/          # Express route definitions
│   ├── middleware/      # Auth, authorization, Cloudinary config
│   ├── db/              # Database connection (Prisma/Postgres)
│   ├── types/           # TypeScript type definitions
│   └── server.ts        # App entry point
├── scripts/             # Seed scripts (cars, invite codes)
├── migrations/          # Database migration snapshots
├── prisma.config.ts     # Prisma configuration
├── tsconfig.json        # TypeScript config
└── package.json         # Scripts and dependencies
```

## Environment Variables

Defined in `.env` (see `.env.example`):

- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — JWT signing secret
- `FASTAPI_URL` — AI recommendations service URL
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Cloudinary credentials

## Scripts

- `pnpm dev` — Run dev server with hot reload (tsx watch)
- `pnpm build` — Compile TypeScript to `dist/`
- `pnpm start` — Run production build
- `pnpm typecheck` — Type-check without emitting
- `pnpm contract:emit` — Emit Prisma contract

## API Modules

- **Auth** (`/auth`) — Register, login, JWT issuance
- **Cars** (`/cars`) — List, search, filter cars
- **Bookings** (`/bookings`) — Create, view, manage bookings
- **Users** (`/users`) — User profile management
- **Recommendations** (`/recommendations`) — AI-powered car suggestions
- **Manage Car** — Admin car inventory management

## Running Locally

1. Copy `.env.example` to `.env` and fill values.
2. `pnpm install --ignore-scripts` (or `pnpm install`)
3. `pnpm dev`

## Deployment

Build with `pnpm build`, then run `pnpm start` (serves `dist/server.js`).

## Notes

- Build scripts for bcrypt/esbuild are ignored; run `pnpm approve-builds` if native builds are needed.
- Database requires PostgreSQL >= 15.
