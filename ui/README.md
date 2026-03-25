# ITMS Frontend

React + TypeScript + Vite frontend for the **Intelligent Task Management System**.

---

## Prerequisites

> **The ITMS API (Exercise 12) must be running before starting the UI.**
>
> Start the API server first:
> ```bash
> # From the workspace root
> npm run dev        # starts the Express API on http://localhost:3000
> ```

---

## Getting Started

```bash
# 1. Copy the environment file
cp .env.example .env.local

# 2. Install dependencies
cd ui
npm install

# 3. Start the Vite dev server
npm run dev
```

The UI will be available at **http://localhost:5173**.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:3000/api/v1` | Base URL of the ITMS REST API |

---

## Project Structure

```
ui/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── .env.example
└── src/
    ├── main.tsx              ← React entry point
    ├── App.tsx               ← Router + top-level layout
    ├── vite-env.d.ts         ← Vite env type declarations
    ├── types/
    │   └── index.ts          ← TypeScript types (Task, User, ApiResponse, …)
    ├── services/
    │   ├── api.ts            ← Shared Axios client with envelope interceptor
    │   ├── tasks.ts          ← Task API functions (UC-001 – UC-005)
    │   └── users.ts          ← User API functions
    ├── components/           ← Reusable UI components (added in Step 2+)
    └── pages/                ← Full-page views (added in Step 2+)
```

---

## API Envelope

Every response from the API follows the shape:

```ts
{
  success: boolean;
  data: T;
  error: string | null;
  meta?: { total?: number; page?: number; limit?: number; };
}
```

The shared `apiClient` in `src/services/api.ts` unwraps this envelope automatically — service functions return `data` directly and throw on `success: false`.
