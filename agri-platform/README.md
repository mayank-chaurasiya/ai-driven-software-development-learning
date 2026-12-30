# Agri Platform

Run the React and TypeScript prototype with Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Use `npm run build` for a type check and production bundle, and `npm run preview` to serve the bundle locally. A static host must serve `index.html` for React Router paths.

## Try the demo

- The initial profile is Arjun Mehta, a Buyer at Green Valley Farms. The header profile menu switches between Buyer, Seller, Machine Owner, and Worker.
- Choosing the individual option switches to Worker. Choosing a company restores the last company role. The personal dashboard shows only the worker's own assignments, shifts, and earnings.
- Open **Demo controls** from the sidebar or mobile menu to simulate an empty or failed dashboard. The recovery button restores the sample summaries.
- Trade documents always shows **Not available** to demonstrate a missing summary provider. Platform core has no metrics.
- Sign out to restrict navigation to Home. Demo settings persist for the current tab. Sign-in and credentials are simulated.

## Implementation

`src/modules.ts` defines module routes, names, and owning groups. The shell, pages, and mock dashboard use the same registry. Shared Tailwind styles are in `src/styles.css` and reusable controls in `src/shared/ui.tsx`.

`src/shared/api.ts` passes a GET request for `/api/v1/integration/dashboard?page=1&pageSize=8` to the in-memory handler in `src/mock/dashboard.ts`. It supplies a demo bearer token and includes `X-Company-Id` only for company profiles. No backend or external service is needed. Amounts stay in INR or RUB and timestamps display in Asia/Kolkata (IST).

## Verification

Run `npm test` with Google Chrome installed. Playwright starts or reuses Vite on port 5173 and tests navigation, profiles, dashboard states, formatting, mock pagination, and responsive layouts.
