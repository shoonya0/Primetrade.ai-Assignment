# Assignment frontend

React (Vite) single-page app for the intern assignment backend: JWT auth against FastAPI at `/api/v1`, protected routes, and a dashboard that calls `/auth/me` and `/products`.

## Prerequisites

- Node.js 20+ (see Vite’s engine hint in `package.json`)
- Backend running on port **8000** — start the FastAPI app after MySQL, Redis, and migrations are configured (see [`../backend/README.md`](../backend/README.md), [`../README.md`](../README.md), and optional [`../LOCAL_SETUP.md`](../LOCAL_SETUP.md) for local database setup)

## Setup

1. Install dependencies:

   ```bash
   cd Assignment/frontend
   npm install
   ```

2. Configure the API base URL. Copy the example env file and edit if needed:

   ```bash
   copy .env.example .env
   ```

   Set `VITE_API_URL` to your API origin **without** a trailing slash, for example:

   ```env
   VITE_API_URL=http://localhost:8000
   ```

   The client calls `${VITE_API_URL}/api/v1/...`. If `VITE_API_URL` is omitted, it defaults to `http://localhost:8000`.

3. Ensure the backend allows this origin in CORS (default includes `http://localhost:5173`).

## Run (development)

```bash
npm run dev
```

Open the printed URL (typically `http://localhost:5173`).

## Build (production)

```bash
npm run build
npm run preview
```

Serve the `dist/` folder behind your static host; set `VITE_API_URL` at build time to the public API URL.

## Features

- **Auth**: Register and login against `POST /api/v1/auth/register` and `POST /api/v1/auth/login`. JWT is stored in `localStorage` and sent on requests (except login/register) via Axios interceptors.
- **Session**: `GET /api/v1/auth/me` refreshes the profile on load. Expired or invalid tokens clear storage; `401` responses that used a bearer token trigger a redirect to login with a toast.
- **Dashboard**: Shows user fields from the API and a sample table from `GET /api/v1/products` (authenticated).
- **UI**: Tailwind CSS, responsive layout, loading states, form validation, and `react-toastify` for feedback.

## Project layout

| Path | Purpose |
|------|---------|
| `src/api/client.js` | Axios instance, `localStorage` session helpers, auth interceptors |
| `src/api/auth.js` | Login, register, `fetchCurrentUser` |
| `src/api/products.js` | Product list/detail helpers |
| `src/context/auth-context.js` | `AuthContext` instance creation (exports the context object) |
| `src/context/AuthContext.jsx` | `AuthProvider` component and session state management |
| `src/hooks/useAuth.js` | `useAuth()` hook to access auth context |
| `src/components/Navbar.jsx` | Navigation and auth actions |
| `src/components/ProtectedRoute.jsx` | Requires authentication |
| `src/components/PublicOnlyRoute.jsx` | Redirects authenticated users away from login/register |
| `src/pages/*` | Home, Login, Register, Dashboard, Products |

## Lint

```bash
npm run lint
```
