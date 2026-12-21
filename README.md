# CaterPro Client

Frontend for **CaterPro**, a catering service management platform.

Built with Next.js (App Router), Tailwind CSS and ShadCN UI. JavaScript only.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

The app opens at http://localhost:3000.

## Environment variables

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express server |
| `MONGODB_URI` | MongoDB Atlas connection string (BetterAuth stores users here) |
| `BETTER_AUTH_SECRET` | Long random secret used by BetterAuth |
| `BETTER_AUTH_URL` | Public address of this app |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google login credentials |
| `ADMIN_*`, `SEED_APP_URL` | Only for `scripts/seed-admin.mjs` |

(The full README with live URL, features and packages is completed at the end of the project.)
