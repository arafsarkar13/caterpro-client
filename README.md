# CaterPro Client

Production frontend for **CaterPro**, an online catering service management
platform that connects customers with professional catering businesses.

- **Live site:** https://cater-bd.vercel.app/
- **Live API:** https://caterpro-server-10.vercel.app/
- **Repository:** https://github.com/arafsarkar13/caterpro-client
- **Backend repository:** https://github.com/arafsarkar13/caterpro-server

## What is CaterPro?

CaterPro lets customers discover catering packages, compare menus and pricing,
submit event booking requests, track service progress, pay after the event is
completed, and review caterers. Catering managers run their own packages,
menu items, booking requests, events, and revenue. Administrators moderate the
platform, approve managers/partner applications, and oversee users, packages,
categories, bookings, and transactions.

## Core workflows

1. **Customer books catering**
   - Browse/search/filter/sort packages.
   - Open a package detail page and review the fixed price, included menu,
     images, caterer information, and reviews.
   - Submit a booking request with event type, date, location, guest count, and
     special instructions.
   - Track the booking until the caterer marks the event completed.
   - Pay the full amount through SSLCommerz, then optionally leave a review.

2. **Manager fulfils the booking**
   - Create/edit packages with menu items inside each package.
   - Review pending booking requests and accept or decline them.
   - Move confirmed events through `Confirmed → Preparation → In Progress →
     Completed`.
   - Monitor payments and completed bookings awaiting customer payment.

3. **Admin moderates the platform**
   - Approve catering managers and paid partner applications.
   - Manage customers, managers, categories, packages, bookings, and
     transactions.
   - View platform analytics, revenue, awaiting-payment totals, and monthly
     revenue trends.

## Role capabilities

| Capability | Customer | Manager | Admin |
| --- | --- | --- | --- |
| Browse public packages/details | Yes | Yes | Yes |
| Submit booking requests | Yes | No | No |
| Pay after event completion | Yes | No | No |
| Leave reviews | Yes | No | No |
| Manage packages/menu | No | Own packages | Platform-wide |
| Accept/reject booking requests | No | Own packages | Platform-wide |
| Update event progress | No | Own events | Platform-wide |
| View payments/revenue | Own payments | Own revenue | Platform-wide |
| Manage users/roles/categories | No | No | Yes |
| Moderate bookings/transactions | No | No | Yes |

## Key features

### Public website

- Responsive navbar, hero section, featured packages, categories, "How it
  works", testimonials, about/contact pages, and footer.
- Package listing backed by the API with search, category and price filters,
  price sorting, pagination, and clear empty states.
- Package detail pages with image gallery, grouped menu items, reviews, caterer
  information, wishlist support, and booking form.
- Custom `404` and `unauthorized` pages.

### Authentication & access control

- Email/password registration and login with password validation.
- Google social sign-in.
- Persistent sessions through BetterAuth.
- Role-based dashboards for `customer`, `manager`, and `admin`.
- Users cannot self-assign elevated roles; manager access is granted through
  the admin/partner approval flow.
- Protected pages redirect unauthenticated or wrong-role users.

### Customer dashboard — `/dashboard/customer`

- Overview stats: bookings, pending requests, confirmed/active events,
  completed events, total paid, awaiting-payment banner, status distribution,
  and recent bookings.
- `/dashboard/customer/packages` — package exploration inside the dashboard.
- `/dashboard/customer/bookings` — booking list with status/payment tracking
  and pending cancellation.
- `/dashboard/customer/bookings/[id]` — complete booking details, menu items,
  progress history, payment summary, transaction history, review, and PDF
  quotation download.
- `/dashboard/customer/payments` — payment/transaction history.
- `/dashboard/customer/wishlist` — saved packages.
- `/dashboard/customer/notifications` — in-app notifications.
- `/dashboard/customer/profile` — personal profile management.

### Manager dashboard — `/dashboard/manager`

- Overview analytics for packages, requests, confirmed bookings, completed
  events, revenue, successful transactions, and completed events awaiting
  payment.
- `/dashboard/manager/packages` and `/dashboard/manager/packages/[id]` —
  package CRUD with menu items managed inside each package.
- `/dashboard/manager/bookings` — pending booking requests with customer,
  event, package, menu, and total details; accept/decline actions.
- `/dashboard/manager/bookings/[id]` — full booking details for the manager's
  own bookings.
- `/dashboard/manager/events` — confirmed/preparation/in-progress/completed
  events with progress actions.
- `/dashboard/manager/calendar` — monthly event calendar.
- `/dashboard/manager/payments` — payment records, revenue received, pending
  payments, awaiting-payment list, and transaction detail modal.
- `/dashboard/manager/profile` — business and personal profile management.

### Admin dashboard — `/dashboard/admin`

- Overview statistics: customers, managers, packages, bookings, completed
  events, revenue, monthly revenue chart, status distribution, and popular
  packages.
- `/dashboard/admin/managers` and `/dashboard/admin/managers/[id]` — manager
  approval/activation, details, associated packages/bookings, and business
  profile editing.
- `/dashboard/admin/customers` — customer list, search, role changes, account
  status, and individual customer details.
- `/dashboard/admin/packages`, `/dashboard/admin/packages/new`, and
  `/dashboard/admin/packages/[id]` — platform-wide package create/edit/delete,
  visibility and availability controls.
- `/dashboard/admin/categories` — category CRUD.
- `/dashboard/admin/bookings` and `/dashboard/admin/bookings/[id]` — all
  bookings with customer/manager/status/payment/date/awaiting-payment filters,
  complete details, flag/note/cancel moderation.
- `/dashboard/admin/requests`, `/dashboard/admin/events`, and
  `/dashboard/admin/calendar` — platform-wide request/event/calendar management.
- `/dashboard/admin/transactions` — transaction monitoring, revenue summaries,
  awaiting-payment tracking, transaction detail modal, and refund status
  management.
- `/dashboard/admin/partner-applications` — paid partner application approval.
- `/dashboard/admin/profile` — admin personal profile.

### Other platform features

- **CaterPro Assistant** — AI chatbot powered by the Gemini API through the
  backend; package recommendations use real database records.
- **Become a Partner** — paid partner application flow with SSLCommerz fee
  payment and admin approval.
- **Email notifications** — optional SMTP emails for booking requests,
  decisions, and payments when configured on the backend.

## Tech stack

- **Framework:** Next.js 16 App Router, React 19
- **Styling:** Tailwind CSS 4 with custom "Warm Saffron" design tokens
- **UI primitives:** Radix UI slot, CVA, lucide-react icons, react-toastify
- **Auth:** BetterAuth with MongoDB adapter, JWT plugin, Google provider
- **Language:** JavaScript (no TypeScript)

## NPM packages

| Package | Purpose |
| --- | --- |
| `next` | App Router framework, routing, server/client components |
| `react`, `react-dom` | UI rendering |
| `better-auth` | Authentication, sessions, JWT, Google OAuth |
| `mongodb` | MongoDB driver for the BetterAuth adapter |
| `tailwindcss`, `@tailwindcss/postcss` | Utility-first styling |
| `tw-animate-css` | Animation utilities |
| `@radix-ui/react-slot` | Accessible primitive used by `Button asChild` |
| `class-variance-authority`, `clsx`, `tailwind-merge` | Component class composition |
| `lucide-react` | Icon set |
| `react-toastify` | Toast notifications |

## How the client talks to the server

- BetterAuth runs inside Next.js at `app/api/auth/[...all]` and stores user
  records in MongoDB.
- Protected API calls go through `lib/api.js` (`apiFetch` / `apiDownload`),
  which attaches the BetterAuth JWT as a Bearer token.
- Public/server-side reads use `lib/api-server.js` (`apiGet`) against
  `NEXT_PUBLIC_API_URL`.
- Dashboard layouts call `requireRole(...)` so each role only sees its own
  navigation and pages; the Express API enforces the same rules server-side.

## Local setup

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev
```

Open http://localhost:3000. The backend must be running for API features
(default http://localhost:5000).

## Environment variables

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express server |
| `MONGODB_URI` | MongoDB Atlas connection string used by BetterAuth |
| `BETTER_AUTH_SECRET` | Long random secret used by BetterAuth |
| `BETTER_AUTH_URL` | Public address of this client app, no trailing slash |
| `GOOGLE_CLIENT_ID` | Google login client ID |
| `GOOGLE_CLIENT_SECRET` | Google login client secret |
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
├── app/
│   ├── api/auth/[...all]/   # BetterAuth handler
│   ├── dashboard/           # Role dashboards: customer, manager, admin
│   ├── packages/            # Public package listing and details
│   ├── become-partner/      # Paid partner application flow
│   └── ...                  # Public pages: home, about, contact, legal
├── components/              # Shared UI and dashboard components
├── lib/                     # auth.js, auth-client.js, api.js, api-server.js, guard.js
├── scripts/                 # seed-admin.mjs
├── public/                  # Static assets
└── package.json
```

## Deployment

Deployed on Vercel. Set all environment variables in the Vercel project
settings and point `NEXT_PUBLIC_API_URL` at the production Express API. The
production API URL is https://caterpro-server-10.vercel.app/.
