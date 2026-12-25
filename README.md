# CaterPro — Client

Frontend for **CaterPro**, a catering service management platform that connects
customers with professional catering businesses.

- **Live site:** https://cater-bd.vercel.app/
- **Repository:** https://github.com/arafsarkar13/caterpro-client
- **Backend repository:** https://github.com/arafsarkar13/caterpro-server

## Purpose

CaterPro lets customers discover catering packages, compare menus and pricing,
submit event booking requests, track service progress, pay after the event is
completed, and review caterers. Catering managers manage their packages, menu
items, booking requests, events, and revenue. Administrators moderate users,
packages, categories, bookings, transactions, and partner applications.

## Key features

### Public website

- Responsive navbar, hero section, featured packages, categories, "How it
  works", testimonials, about/contact pages, and professional footer
- Package listing with backend-powered search, category and price filters,
  price sorting, and pagination
- Package detail pages with image gallery, grouped menu items, reviews, and
  caterer information
- Custom 404 and unauthorized pages

### Authentication

- Email/password registration and login with strong password rules
- Google social sign-in
- Persistent sessions and role-based route protection
- Customer, Manager, and Admin roles; users cannot self-assign elevated roles

### Customer dashboard (`/dashboard/customer`)

- Overview stats and recent bookings
- My Bookings with status tracking and cancellation of pending requests
- Booking details with PDF quotation download
- Payment after service completion via SSLCommerz, transaction history
- Reviews for completed paid bookings
- Wishlist for saving packages
- Profile management and notifications

### Manager dashboard (`/dashboard/manager`)

- Overview analytics (packages, requests, revenue, awaiting payment)
- Package CRUD with menu items managed inside each package
- Booking request accept/reject workflow
- Event progress: Confirmed → Preparation → In Progress → Completed
- Event calendar view
- Payments & revenue overview
- Business and personal profile management

### Admin dashboard (`/dashboard/admin`)

- Platform overview statistics
- Manager and customer management, role changes, activation/deactivation
- Manager business profile management and admin personal profile management
- Package create/edit/delete, visibility, and availability moderation
- Booking request accept/reject, event progress, and event calendar management
- Category CRUD and booking/transaction moderation
- Transaction monitoring, revenue summaries, awaiting-payment tracking, and refund status management
- Partner application approval workflow

### Other

- **CaterPro Assistant** — AI chatbot powered by the Gemini API; recommendations
  use real packages from the database
- **Become a Partner** flow — paid partner application with admin approval
- Optional email notifications via SMTP (configured on the backend)

## Tech stack

- **Framework:** Next.js 16 (App Router), React 19
- **Styling:** Tailwind CSS 4, custom "Warm Saffron" design tokens
- **UI components:** Radix UI slot, CVA, lucide-react icons, react-toastify
- **Auth:** BetterAuth with MongoDB adapter, JWT plugin, Google provider
- **Language:** JavaScript (no TypeScript)

## NPM packages

| Package | Purpose |
| --- | --- |
| `next` | App Router framework |
| `react`, `react-dom` | UI rendering |
| `better-auth` | Authentication, sessions, JWT, Google OAuth |
| `mongodb` | MongoDB driver for BetterAuth adapter |
| `tailwindcss`, `@tailwindcss/postcss` | Styling |
| `tw-animate-css` | Animation utilities |
| `@radix-ui/react-slot` | Accessible UI primitives |
| `class-variance-authority`, `clsx`, `tailwind-merge` | Component styling helpers |
| `lucide-react` | Icons |
| `react-toastify` | Toast notifications |

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev
```

The app opens at http://localhost:3000. The backend must be running for API
features (default http://localhost:5000).

## Environment variables

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express server |
| `MONGODB_URI` | MongoDB Atlas connection string (BetterAuth stores users here) |
| `BETTER_AUTH_SECRET` | Long random secret used by BetterAuth |
| `BETTER_AUTH_URL` | Public address of this app (no trailing slash) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google login credentials |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Only for `scripts/seed-admin.mjs` |
| `SEED_APP_URL` | Only for `scripts/seed-admin.mjs` |

Never commit `.env` or `.env.local`. Keep `.env.example` free of real
credentials.

## Admin account

The admin account is created by `scripts/seed-admin.mjs` using the `ADMIN_*`
environment variables. Credentials are shared securely with the course
instructor and are intentionally not published in this repository.

## Project structure

```text
caterpro-client/
├── app/                  # App Router pages and layouts
│   ├── dashboard/        # Role dashboards (customer, manager, admin)
│   ├── packages/         # Public package listing and details
│   ├── become-partner/   # Paid partner application flow
│   └── api/auth/         # BetterAuth handler
├── components/           # Shared UI components
├── lib/                  # auth.js, auth-client.js, api.js, api-server.js, guard.js
├── scripts/              # seed-admin.mjs
├── public/               # Static assets
└── package.json
```

## Deployment

Deployed on Vercel. Set all environment variables in the Vercel project
settings, and point `NEXT_PUBLIC_API_URL` at the production server URL.
