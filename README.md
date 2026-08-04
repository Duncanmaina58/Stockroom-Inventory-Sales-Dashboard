# Stockroom — Inventory & Sales Dashboard

A full-stack, production-shaped inventory and sales management dashboard built with the **MERN stack in TypeScript** (MongoDB, Express, React, Node).

## Features

**Inventory management**
- Add, edit, and (soft) delete products
- Search by name/SKU/category, filter by category and stock status
- Manual stock adjustment (restock or correction) with an audit-friendly endpoint
- Visual "shelf gauge" stock indicator (in stock / low stock / out of stock)

**Sales management**
- Record a sale from a searchable product picker + cart, with quantity controls
- Stock is decremented **atomically** in the same MongoDB transaction as the sale — a sale can never be recorded without the inventory update succeeding, and vice versa
- Sales history with search, filtering, and a receipt view
- Void a sale to restore stock (refund/undo flow)

**Dashboard**
- Total products, total stock units, low-stock and out-of-stock counts
- Total sales, total revenue, total profit, and revenue for today/this week/this month
- Revenue trend area chart (last 14 days, configurable)
- Product distribution by category (donut chart)
- Top-selling products (bar chart)
- Live low-stock alert list

**Technical**
- MongoDB + Mongoose, with transactions for sale/stock consistency
- Express + TypeScript, centralized error handling, input validation, rate limiting, helmet, CORS
- React + TypeScript + Vite + Tailwind, with Recharts for data visualization
- Responsive layout (sidebar nav on desktop, bottom nav on mobile)
- Dockerfiles for both services + a root `docker-compose.yml` for one-command deployment

## Project structure

```
inventory-dashboard/
├── backend/            Express + TypeScript API
│   └── src/
│       ├── config/      DB connection
│       ├── models/      Product, Sale (Mongoose schemas)
│       ├── controllers/ Business logic per resource
│       ├── routes/      Express routers
│       ├── middleware/  Error handling, validation
│       └── scripts/     Database seed script
├── frontend/            React + TypeScript SPA
│   └── src/
│       ├── api/         Typed Axios client
│       ├── components/  Reusable UI (modals, charts, tables, gauges)
│       ├── pages/        Dashboard, Products, Sales
│       └── types/        Shared TypeScript interfaces
└── docker-compose.yml
```

## Running locally (without Docker)

**Prerequisites:** Node.js 20+, and a MongoDB instance (local `mongod`, or a free MongoDB Atlas cluster).

```bash
# 1. Backend
cd backend
cp .env.example .env        # edit MONGO_URI if needed
npm install
npm run seed                 # optional: loads demo products + 45 days of sales
npm run dev                  # runs on http://localhost:5000

# 2. Frontend (in a new terminal)
cd frontend
npm install
npm run dev                  # runs on http://localhost:5173
```

The frontend dev server proxies `/api` requests to `http://localhost:5000`, so no extra configuration is needed in development.

## Running with Docker

```bash
docker compose up --build
```

This starts MongoDB, the API (port 5000), and the frontend served by Nginx (port 8080). Visit `http://localhost:8080`. Run the seed script once against the containerized database if you want demo data:

```bash
docker compose exec backend npm run seed
```

## Deploying

- **Backend**: any Node host (Render, Railway, Fly.io, an EC2/VM) — set `MONGO_URI` (e.g. a MongoDB Atlas connection string) and `CLIENT_ORIGIN` env vars.
- **Frontend**: any static host (Vercel, Netlify, Cloudflare Pages) or the included Nginx Docker image — set the API base URL via a reverse proxy or by rewriting `frontend/src/api/client.ts`'s `baseURL`.
- **Database**: MongoDB Atlas free tier works well for this project's scale.

## Notable design decisions

- **Soft deletes** for products: deleting a product hides it from the active catalog but keeps historical sale records intact and their revenue/profit numbers accurate.
- **Transactional sales**: `createSale` uses a MongoDB session/transaction so a race condition (e.g. two sales for the last unit) can't oversell stock — the second request fails with a clear "insufficient stock" error instead of corrupting inventory.
- **Voiding, not deleting, a sale**: voiding restores the sold quantity back to stock, which is what a real refund/undo should do.
