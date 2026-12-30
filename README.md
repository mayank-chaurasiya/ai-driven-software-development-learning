# Agri Platform walkthrough

Agri Platform brings eight agricultural business modules into one workspace. The prototype implements Home, a role-based dashboard, company switching, and shared navigation. Each module opens a **Coming soon** page with its owning group and a link back to the dashboard.

The [frontend](agri-platform/) uses React, TypeScript, Tailwind CSS, and React Router. All business data and sign-in flows are simulated locally. The app needs no backend, credentials, or AI services.

## Run locally

Use Node.js 22.12 or later and npm. From the repository root, run these commands.

```sh
cd agri-platform
npm ci
npm run dev
```

Open the URL printed by Vite, usually [http://localhost:5173](http://localhost:5173). A fresh session starts with **Arjun Mehta**, a Buyer at **Green Valley Farms**. The browser keeps your demo selections across reloads in the current tab.

## Walk through the prototype

### 1. Explore Home and the dashboard

1. On Home (`/`), switch between grid and list views to browse the eight modules.
2. Select **Go to Dashboard**. The dashboard (`/dashboard`) shows your name, role, company, and the last update time in Indian Standard Time (IST).
3. Under **Orders**, select **Purchase orders**. The Orders page identifies Group 3 as the owner. Select **Back to dashboard** to return.
4. Check **Payments and invoices**. The default Buyer sees INR 1,24,500 and RUB 36,900 payable. The app keeps the currencies separate and performs no conversion.

Each dashboard card shows up to three linked metrics. **Platform core** has no numerical summary. **Trade documents** deliberately has no summary provider, so it displays **Not available** while the other cards load normally.

### 2. Change company and role

Use the company menu in the header to switch to **Harvest Foods**. As the Buyer, check that purchase orders change from 18 to 13. Then open the profile menu beside the user's initials and try each role.

| Demo user | Role | What to check |
| --- | --- | --- |
| Arjun Mehta | Buyer | Purchase orders and amounts payable |
| Priya Sharma | Seller | Active listings, low stock, and sales orders |
| Vikram Singh | Machine Owner | Machines owned, machines on rent, and booking requests |
| Anita Patel | Worker | Personal assignments, upcoming shifts, and earnings |

Selecting **No company / Individual worker** also switches to Anita. The dashboard reads **Personal / No Company**. All eight modules remain accessible, but company figures disappear. Selecting a company again restores the previous company role.

### 3. Test loading and recovery

Open **Demo controls** at the bottom of the sidebar. On mobile, open the hamburger menu first. Choose a **Dashboard response** and select **View dashboard**.

| Response | Expected result | Recovery |
| --- | --- | --- |
| Sample summaries | Loading placeholders followed by eight module cards | No action needed |
| Empty dashboard | “No summaries yet” | Select **Restore sample data** |
| Request failed | “Dashboard unavailable” | Select **Try again** |

Both recovery buttons restore the sample summaries. These options simulate a response for the whole dashboard. The missing Trade documents provider affects only its own card.

### 4. Check signed-out and mobile navigation

Select **Sign out**. Home remains visible with a sign-in prompt and read-only module descriptions. Opening `/dashboard` or a module URL redirects to Home. Select **Sign in** to restore access.

At phone widths, open the navigation drawer and select **Logistics**. The drawer closes when the page opens. Reopen it to check that Logistics is highlighted.

## Module routes and ownership

| Group | Module | Route |
| --- | --- | --- |
| 1 | Platform core | `/core` |
| 2 | Food catalogue | `/catalogue` |
| 3 | Orders | `/orders` |
| 4 | Trade documents | `/documents` |
| 5 | Logistics | `/logistics` |
| 6 | Manpower | `/manpower` |
| 7 | Machinery | `/machinery` |
| 8 | Payments and invoices | `/billing` |

## How the frontend works

- [Application entry point](agri-platform/src/main.tsx) manages the demo session and routes. The [shared shell](agri-platform/src/Shell.tsx) provides the header, switchers, sidebar, and mobile drawer.
- The [module registry](agri-platform/src/modules.ts) defines names, route IDs, icons, descriptions, and group numbers. Navigation, Home, and the mock dashboard use this same list.
- The [dashboard](agri-platform/src/pages/Dashboard.tsx) requests summaries through [shared/api.ts](agri-platform/src/shared/api.ts). The helper attaches a mock bearer token and includes `X-Company-Id` only for company profiles.
- The [in-memory handler](agri-platform/src/mock/dashboard.ts) processes `GET /api/v1/integration/dashboard?page=1&pageSize=8` and returns a paged response with one entry per module in the normal demo. The request stays in the browser.
- [Shared components](agri-platform/src/shared/ui.tsx) and [Tailwind styles](agri-platform/src/styles.css) define the controls, cards, tables, and feedback states. [Formatting helpers](agri-platform/src/shared/format.ts) handle currency and IST timestamps.

## Verify the build and tests

Run these commands from `agri-platform/`. The browser tests require Google Chrome.

```sh
npm run build
npm test
```

The build type-checks the frontend and creates the production bundle in `dist/`. The [seven Playwright tests](agri-platform/tests/platform.spec.ts) cover navigation, role and company changes, signed-out access, recovery states, mobile layouts, mock pagination, and formatting. Playwright starts or reuses Vite on port 5173.

Run `npm run preview` after building to inspect the production bundle locally.
