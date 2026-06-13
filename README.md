# DataBundleHub

A complete full-stack **data bundle store** where customers can buy mobile data
bundles (MTN, Telecel, AirtelTigo) online, pay from a wallet / mobile money /
card, and track their orders — with a full admin console for managing the
catalog, orders, users and transactions.

> Currency is GHS (₵). The payment flow is a **mock gateway** (no real keys
> required) and is structured so a real provider like Paystack can be dropped in.

## Features

### Storefront (customer)
- Landing page with networks, popular bundles and value props
- Browse & search bundles, filter by network and category (daily/weekly/monthly/unlimited/social), sort by price/data/newest
- JWT authentication (register, login, profile, change password)
- Cart with quantities (persisted in `localStorage`)
- Checkout to any recipient phone number, pay via Wallet / Mobile Money / Card
- Wallet: top up and pay from balance, full transaction history
- Order history with live status and order detail receipts

### Admin console (`/admin`, admin role only)
- Dashboard: revenue, orders, customers, bundles, orders-by-status, top sellers, recent orders
- Bundles: full CRUD (create / edit / delete, toggle active & popular)
- Networks: full CRUD (color, slug, logo text)
- Orders: filter by status and update fulfilment status
- Users: view, promote/demote admin, enable/disable
- Transactions ledger

## Tech stack
- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, React Router, Axios
- **Backend:** Node.js, Express, TypeScript, Prisma, JWT, Zod
- **Database:** SQLite (swap the Prisma `datasource` to Postgres/MySQL for production)

## Project structure
```
data-bundle-hub/
├── client/   # React + Vite frontend
└── server/   # Express + Prisma API
```

## Getting started

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Set up the database (creates SQLite db + seeds data)
```bash
npm run db:setup
```

### 3. Run both apps (API on :4000, web on :5173)
```bash
npm run dev
```

Then open http://localhost:5173. The Vite dev server proxies `/api` to the
backend, so no extra config is needed.

### Environment variables (`server/.env`)
Copy `server/.env.example` to `server/.env`:
```
DATABASE_URL="file:./dev.db"
JWT_SECRET="change-me-in-production"
PORT=4000
CLIENT_ORIGIN="http://localhost:5173"
```

## Demo accounts (created by the seed)
| Role  | Email                       | Password   |
|-------|-----------------------------|------------|
| Admin | admin@databundlehub.com     | admin1234  |
| User  | demo@databundlehub.com      | user1234   |

The demo user starts with a ₵100 wallet balance.

## API overview
| Method | Endpoint                  | Description                       |
|--------|---------------------------|-----------------------------------|
| POST   | `/api/auth/register`      | Create account                    |
| POST   | `/api/auth/login`         | Login                             |
| GET    | `/api/auth/me`            | Current user                      |
| GET    | `/api/networks`           | List networks                     |
| GET    | `/api/bundles`            | List bundles (filter/search/sort) |
| POST   | `/api/orders`             | Checkout / place order            |
| GET    | `/api/orders`             | My orders                         |
| GET    | `/api/wallet`             | Wallet balance                    |
| POST   | `/api/wallet/topup`       | Top up wallet                     |
| GET    | `/api/transactions`       | My transactions                   |
| *      | `/api/admin/*`            | Admin-only management endpoints   |

## Useful scripts
| Command                | What it does                          |
|------------------------|---------------------------------------|
| `npm run dev`          | Run server + client together          |
| `npm run build`        | Build both apps                       |
| `npm run lint`         | Lint both apps                        |
| `npm run typecheck`    | Typecheck both apps                   |
| `npm run db:setup`     | Push schema + seed (from repo root)   |
| `npm run db:reset` *(in `server/`)* | Reset & reseed the database |
