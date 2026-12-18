# Pure Water Management

Admin dashboard for customers, riders, 12L and 19L water-can deliveries, scheduling, stock, payments, expenses and reporting. The frontend uses Next.js App Router, React, Tailwind CSS and Recharts. There is no backend yet.

## Run locally

1. Install dependencies: `npm ci`.
2. Start the dev server: `npm run dev`.
3. Open the existing browser address, normally `http://127.0.0.1:4173` for this Windows project.

For a production check, run `npm run build`, then `npm start`. Run `npm run lint` for code checks.

### Keep your existing records

LocalStorage keys and data format are unchanged. Keep the **same browser profile, protocol, host and port** you used before. `localhost` and `127.0.0.1` are different storage origins. If the old app used a different port, stop that process, then run `npm run dev -- --port YOUR_OLD_PORT` and open the same old address. If you need to move to a new origin, export in Settings on the old origin first, then restore the JSON backup on the new one.

This admin demo is designed for browser-local storage, so data-backed screens render in the browser. PostgreSQL and Express are not part of this migration.
