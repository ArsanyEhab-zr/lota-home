# Lota Home (لؤطة هوم) — E-Commerce Platform

A modern, bilingual (Arabic RTL / English LTR) full-stack e-commerce platform for **Lota Home**, specializing in modern homeware, smart kitchen appliances, dining essentials, and lifestyle decor.

---

## Project Overview

Lota Home is built with a decoupled architecture:
- **Storefront (`frontend/`):** A responsive Next.js App Router application featuring dynamic light/dark themes, bilingual routing (`ar` / `en`), animated UI transitions, persistent guest cart & order tracking, and Paymob / Cash-on-Delivery checkout flows.
- **Backend & Admin (`backend/`):** A Laravel 12 REST API and Filament v4 admin panel managing products, categories, delivery cities, orders, OTP verification, Meta Pixel / Conversions API events, and site settings.

---

## Tech Stack

### Frontend
- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript 5, React 19
- **Styling:** Tailwind CSS v4, CSS Custom Properties (Light & Dark themes)
- **Animations:** Framer Motion
- **State & Data:** TanStack React Query, React Context (`CartContext`, `GuestContext`)
- **i18n:** `next-intl` (Arabic RTL & English LTR)

### Backend
- **Framework:** Laravel 12 (PHP 8.2+)
- **Admin Panel:** Filament v4
- **Auth & API:** Laravel Sanctum
- **Database:** MySQL / MariaDB (or SQLite for local testing)
- **Payments:** Paymob integration + Cash on Delivery (COD)

---

## Project Structure

```text
lota-home/
├── backend/                 # Laravel 12 API & Filament Admin Panel
│   ├── app/
│   │   ├── Filament/        # Admin resources & pages
│   │   ├── Http/            # API controllers, requests, middleware
│   │   ├── Models/          # Eloquent models
│   │   └── Services/        # Paymob, OTP, Meta CAPI services
│   ├── config/              # CORS, Sanctum, Services config
│   ├── database/            # Migrations & seeders
│   └── routes/              # API & web routes
├── frontend/                # Next.js 16 Storefront
│   ├── app/
│   │   ├── [locale]/        # Localized pages (ar/en)
│   │   └── globals.css      # Theme variables & Tailwind v4 setup
│   └── src/
│       ├── components/      # UI, Layout, Home, Product components
│       ├── context/         # Cart & Guest contexts
│       ├── hooks/           # React Query API hooks
│       └── lib/             # API client & helpers
└── README.md
```

---

## Prerequisites

- **Node.js:** `>= 20.x` (with `npm` or `pnpm`)
- **PHP:** `>= 8.2`
- **Composer:** `>= 2.x`
- **Database:** MySQL 8.0+ / MariaDB 10.6+ (or SQLite)

---

## Local Setup & Installation

### 1. Clone the Repository
```bash
git clone https://github.com/ArsanyEhab-zr/lota-home.git
cd lota-home
```

### 2. Backend Setup (`backend/`)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```
Configure your database credentials in `backend/.env` (e.g., `DB_DATABASE=locta`, `DB_USERNAME`, `DB_PASSWORD`), then run migrations and seeders:
```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve
```
The backend API will be available at `http://localhost:8000` and the Filament admin panel at `http://localhost:8000/admin`.

### 3. Frontend Setup (`frontend/`)
```bash
cd ../frontend
npm install
cp .env.example .env.local
```
Ensure `NEXT_PUBLIC_API_URL=http://localhost:8000` is set in `frontend/.env.local`, then start the development server:
```bash
npm run dev
```
The storefront will be available at `http://localhost:3000`.

---

## Build & Deployment Notes

- **Frontend Production Build:**
  ```bash
  cd frontend
  npm run build
  npm run start
  ```
- **Backend Production Optimization:**
  ```bash
  cd backend
  composer install --no-dev --optimize-autoloader
  php artisan config:cache
  php artisan route:cache
  php artisan view:cache
  ```
- **CORS & Sanctum:** Ensure `FRONTEND_URL` and `SANCTUM_STATEFUL_DOMAINS` in `backend/.env` match your production frontend domain.

---

## Handover Notes

- **Firebase Removed:** Push notifications and Firebase SDKs have been intentionally removed to keep the architecture lean.
- **Image Optimization:** `images.unoptimized: true` is enabled in `frontend/next.config.ts` to allow direct rendering of external image URLs without server proxy issues.
- **Theme System:** Light and Dark modes are powered by CSS variables in `frontend/app/globals.css` and `ThemeScript.tsx` (using `useServerInsertedHTML` for React 19 compatibility).
