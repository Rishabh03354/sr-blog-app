# Inkwell — Full Stack Blog Application

A responsive full-stack blog publishing platform built with **React**, **TypeScript**, **Tailwind CSS**, **Express.js**, **Prisma**, and **SQLite / PostgreSQL**.

### Live Deployment

- **Frontend (Vercel):** https://sr-blog-app.vercel.app
- **Backend API (Render + PostgreSQL):** https://sr-blog-api.onrender.com

---

## Features

- **Email & Password Authentication**: User signup, login, persistent JWT sessions, and protected routes (`POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`).
- **Public Blog Feed with Pagination & Search**: Anyone (including unauthenticated visitors) can browse paginated blog listings and search posts by title or content.
- **Public Blog Detail View**: Full article reading view with author attribution, publish/update timestamps, and estimated read time.
- **Authenticated Blog Creation**: Only signed-in users can create and publish new blog posts.
- **Author-Only Edit & Delete**: Only the original author of a post sees Edit/Delete controls in the UI, and the backend strictly enforces ownership (`403 Forbidden` for non-authors).
- **Responsive Design**: Clean editorial layout tailored for both desktop and mobile screens, including a collapsible mobile navigation drawer and confirmation modal.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite, React Router v7, Tailwind CSS v4, Lucide Icons |
| **Backend** | Node.js, Express 4, TypeScript, Zod, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Helmet, CORS |
| **Database & ORM** | Prisma ORM (SQLite for zero-config local dev, PostgreSQL for production) |
| **Testing** | Vitest + Supertest |

---

## Project Structure

```text
sr-blog-app/
├── package.json                  # Root helper scripts
├── render.yaml                   # Render Blueprint (Backend + PostgreSQL)
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma             # SQLite schema (local development)
│   │   ├── schema.postgresql.prisma  # PostgreSQL schema (cloud production)
│   │   └── seed.ts                   # Sample users & blog posts seed script
│   ├── src/
│   │   ├── app.ts
│   │   ├── server.ts
│   │   ├── config/env.ts
│   │   ├── controllers/
│   │   ├── lib/prisma.ts
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── utils/
│   └── tests/api.test.ts         # Automated API integration tests
└── frontend/
    ├── vercel.json               # SPA rewrite rules for Vercel
    └── src/
        ├── api/                  # Typed HTTP client & endpoint wrappers
        ├── components/           # Navbar, BlogCard, Pagination, Modals, Toast
        ├── context/              # AuthContext
        └── pages/                # Listing, Detail, Create, Edit, Login/Signup
```

---

## Running Locally

### Prerequisites

- **Node.js** v20+ (tested on v24)
- **npm** v10+

### 1. Install Dependencies

From the repository root:

```bash
npm run install:all
```

### 2. Configure Environment Variables

Copy the example env files if `.env` does not already exist:

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

Default `backend/.env`:

```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="local-dev-secret-change-in-production"
JWT_EXPIRES_IN="7d"
CORS_ORIGIN="http://localhost:5173"
```

Default `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

### 3. Initialize & Seed the Local Database

```bash
cd backend
npx prisma generate
npx prisma db push
npm run prisma:seed
```

> Seeded demo accounts (optional, password: `Password123!`):
> - `aarav.mehta@example.com`
> - `priya.nair@example.com`

### 4. Start Development Servers

Run both backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) together from the repository root:

```bash
npm run dev
```

Or run them in two separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:frontend
```

### 5. Run Tests & Production Builds

```bash
# Run backend API integration tests
npm test

# Typecheck and build both backend and frontend
npm run build
```

---

## REST API Reference

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/signup` | Public | Register a new user (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Get currently authenticated user profile |
| `GET` | `/api/blogs?page=1&limit=6&search=` | Public | List blogs with pagination & optional search |
| `GET` | `/api/blogs/:id` | Public | Fetch full blog post by ID |
| `POST` | `/api/blogs` | Bearer JWT | Create a new blog post (`title`, `content`) |
| `PUT` | `/api/blogs/:id` | Author JWT | Update blog post (`403` if not author) |
| `DELETE` | `/api/blogs/:id` | Author JWT | Delete blog post (`403` if not author) |

---

## Cloud Deployment Guide

### Option A: Render (Backend + PostgreSQL) + Vercel (Frontend)

#### 1. Deploy Backend & PostgreSQL on Render
1. Push this repository to GitHub.
2. In [Render](https://render.com/), click **New + -> Blueprint** and connect your GitHub repository (`render.yaml` is automatically detected).
   - Or manually create a **PostgreSQL** database and a **Web Service** with root directory `backend`:
     - **Build Command**: `npm install && npx prisma generate --schema=prisma/schema.postgresql.prisma && npm run build`
     - **Start Command**: `npx prisma db push --schema=prisma/schema.postgresql.prisma --skip-generate && npm start`
3. Note your deployed backend URL (e.g., `https://sr-blog-api.onrender.com`).

#### 2. Deploy Frontend on Vercel
1. In [Vercel](https://vercel.com/), import the same GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Add environment variable:
   - `VITE_API_URL` = `https://sr-blog-api.onrender.com`
4. Deploy! (`frontend/vercel.json` handles client-side route rewrites automatically.)

#### 3. Connect CORS
In Render's `sr-blog-api` environment variables, update `CORS_ORIGIN` to your Vercel URL (e.g., `https://your-app.vercel.app`) and redeploy/restart the service.

