# BookHaven — Library Management System

A static frontend web application designed for small libraries to manage their catalog, lending, holds, fines, and member roles. Built with **Vite + React JS** and **Tailwind CSS**, BookHaven runs entirely in the browser with all data stored in **localStorage** — no backend or database required.

---

## Tech Stack

| Layer         | Technology                          |
| ------------- | ----------------------------------- |
| Framework     | React 18 (JavaScript / JSX)        |
| Build Tool    | Vite                                |
| Styling       | Tailwind CSS (utility-first)        |
| Routing       | react-router-dom                    |
| Persistence   | Browser localStorage (JSON)         |
| Hosting       | Static (Vercel)                     |

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

The app opens at [http://localhost:5173](http://localhost:5173).

### Build for production

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

---

## Features

- **Catalog CRUD** — Add, edit, and delete books and copies (ISBN, author, title, year, barcode).
- **Catalog Search** — Real-time client-side search by title, author, or ISBN.
- **Member Management** — Create, update, and remove library members with PII masking.
- **Checkout / Return** — Check out copies to members with automatic due-date calculation; process returns.
- **Holds / Reservation Queue** — Place holds on unavailable books; automatic queue fulfillment on return.
- **Overdue Detection & Fines** — Detect overdue loans and calculate fines in integer minor units (cents).
- **Role-Based Access** — Staff role (full management access) and Member role (browse catalog, view loans/holds).
- **Dashboard with KPIs** — At-a-glance metrics for library operations.
- **Reports** — Overdue loans, fines summary, holds queue, and more.

---

## Project Structure

```
src/
├── components/       # Reusable UI components (forms, tables, modals, cards)
├── contexts/         # React Context providers (AuthContext, RoleContext)
├── data/             # Seed / mock data and localStorage schema constants
├── hooks/            # Custom hooks (useCatalogStore, useMemberStore,
│                     #   useLoanStore, useHoldStore, useFineStore)
├── pages/            # Route-level page components (Dashboard, Catalog,
│                     #   Members, Loans, Holds, Fines, Reports, Login)
└── utils/            # Utility helpers (date calculations, PII masking,
                      #   validation, ID generation)
```

---

## Demo Accounts

BookHaven uses a **mock login** — no real authentication is performed. On the login page, select a role:

| Role     | Access                                                                 |
| -------- | ---------------------------------------------------------------------- |
| **Staff**  | Full access — catalog CRUD, member management, checkout/return, holds, fines, reports, dashboard. |
| **Member** | Browse catalog, view personal loans and holds, place holds.           |

> **Note:** Role selection is simulated in the UI. No passwords or real credentials are required.

---

## Reference Date

All date calculations (due dates, overdue detection, fine accrual) use **2024-06-13** as the fixed reference date. No hardcoded past dates are used — all mock dates are generated relative to this reference.

---

## Deployment

BookHaven is a fully static site suitable for any static hosting provider.

### Vercel (recommended)

A `vercel.json` file is included to handle SPA client-side routing:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

Deploy with:

```bash
npx vercel --prod
```

Or connect the repository to Vercel for automatic deployments on push.

---

## License

This project is **private and proprietary**. All rights reserved. Unauthorized copying, distribution, or modification is strictly prohibited.
