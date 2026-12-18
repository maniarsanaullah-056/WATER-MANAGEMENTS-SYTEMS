# Pure Water Management

Admin dashboard for customers, riders, 12L and 19L water-can deliveries, scheduling, stock, payments, expenses and reporting. The frontend uses Next.js App Router, React, Tailwind CSS and Recharts. For live business data, the frontend connects to the Express API.

## Pages

- / — public overview and features; no login required.
- /admin/login — admin sign-in, followed by the dashboard.
- /dashboard — admin workspace. Unauthenticated users see the sign-in form in live mode.

## Run locally

1. Install dependencies: `npm ci`.
2. Start the dev server: `npm run dev`.
3. Open the existing browser address, normally `http://127.0.0.1:4173` for this Windows project.

For a production check, run `npm run build`, then `npm start`. Run `npm run lint` for code checks.

### Keep your existing records

LocalStorage keys and data format are unchanged. Keep the **same browser profile, protocol, host and port** you used before. `localhost` and `127.0.0.1` are different storage origins. If the old app used a different port, stop that process, then run `npm run dev -- --port YOUR_OLD_PORT` and open the same old address. If you need to move to a new origin, export in Settings on the old origin first, then restore the JSON backup on the new one.

The optional demo uses only browser storage. The live system uses Express and PostgreSQL; browser records are not moved automatically.

## Connect the frontend to the backend

Copy .env.example to .env.local, then run npm ci and npm run dev. The example connects to the Express service on localhost port 5001; use the same hostname in the frontend URL and backend FRONTEND_ORIGIN. Set NEXT_PUBLIC_WATER_API_URL before starting development or building the hosted frontend. Without it, the public landing page remains available and Admin Login reports missing configuration. Direct dashboard access can still show the optional local demo. With it enabled, admin sign-in gates access and all business reads and writes use the backend. The first admin requires the separate ADMIN_SETUP_KEY from the backend's ignored local .env. Never add that key, a database password, or a database URI to the frontend environment. Live mode deliberately disables browser backup import and demo reset, and does not migrate old browser records.
