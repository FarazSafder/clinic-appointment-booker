# PulseFlow — Clinic Appointment Booker

A full-stack clinic appointment management web application built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Neon Serverless PostgreSQL**.

## Features

- **Authentication & Session Management**
  - Staff login with `bcryptjs` password hashing and `jose` JWTs.
  - Short-lived **access tokens** (`Authorization: Bearer`) + long-lived **`httpOnly` refresh tokens** stored in PostgreSQL (`refresh_tokens`) with rotation on refresh.
  - Automatic `401` refresh-and-retry via Axios interceptors (`shared/lib/api-client.ts`) and API route protection via `proxy.ts`.
  - Token verification endpoint (`/api/auth/verify`) to guard login redirects cleanly.
- **Appointment Management**
  - Create, view, edit, and update status (`Booked`, `Completed`, `Cancelled`) of appointments.
  - Optional **Reason for visit** field with full form and API validation.
  - Server-side validation for clinic hours (**9:00 AM – 5:00 PM**, closed Sundays) and overlapping doctor schedule conflicts (including PostgreSQL exclusion constraint handling).
- **Dynamic Available Time Slots**
  - `/api/appointments/available-slots` calculates free slots per doctor and date based on existing bookings, starting right when a doctor becomes free and snapping subsequent slots back to the 15-minute grid.
- **Filtering, Search & Pagination**
  - Filter appointments by **status**, **doctor**, **date**, and **debounced search** (patient name or phone).
  - Configurable rows per page (`10`, `25`, `50`, `100`) with server-side pagination and skeleton loading states.

## Tech Stack

- **Framework:** Next.js `16.4.6` (App Router, Turbopack), React `19`, TypeScript
- **Styling & UI:** Tailwind CSS `v4`, shadcn/ui (`@base-ui/react`), Lucide icons, Motion
- **State & Data Fetching:** TanStack React Query, Redux Toolkit, `redux-persist`, Axios
- **Forms & Validation:** React Hook Form, Zod
- **Database & Auth:** `@neondatabase/serverless` (PostgreSQL), `jose`, `bcryptjs`

## Project Structure

```text
├── app/
│   ├── (public)/(auth)/(login)/        # Login page (/)
│   ├── (secure)/(dashboard)/           # Protected dashboard layout & /appointments
│   └── api/
│       ├── appointments/               # GET, POST /api/appointments
│       │   ├── [id]/                   # GET, PATCH /api/appointments/:id
│       │   └── available-slots/        # GET /api/appointments/available-slots
│       ├── auth/                       # Login, refresh, verify, logout routes
│       └── user/                       # Staff user creation route
├── features/
│   ├── public/auth/                    # Login form, auth hooks & services
│   └── secure/
│       ├── appointments/               # Table, filters, create/edit dialogs, skeletons
│       └── dashboard/                  # Header, sidebar, user menu & logout
├── shared/
│   ├── components/ui/                  # Reusable UI primitives
│   └── lib/                            # Axios client, Neon DB client, JWT helpers
├── store/                              # Redux store & user slice
└── proxy.ts                            # API route authentication guard
```

## Environment Variables

Create a `.env` file in the project root with the following variables:

```env
DATABASE_URL=your_neon_postgres_connection_string

NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api

JWT_ALG=HS256
JWT_EXPIRY=30m
JWT_SECRET=your_access_token_secret

JWT_REFRESH_ALG=HS256
JWT_REFRESH_EXPIRY=7d
JWT_REFRESH_SECRET=your_refresh_token_secret
```

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth` | Public | Staff login; returns user + `access_token`, sets `refresh_token` cookie |
| `POST` | `/api/auth/refresh` | Cookie | Verifies & rotates `refresh_token`, returns fresh `access_token` |
| `POST` | `/api/auth/verify` | Public | Validates an `access_token` |
| `POST` | `/api/auth/logout` | Cookie | Deletes `refresh_token` from DB and clears cookie |
| `GET` | `/api/appointments` | Bearer | Paginated & filtered list of appointments (`page`, `limit`, `status`, `doctor`, `date`, `search`) |
| `POST` | `/api/appointments` | Bearer | Create a new appointment with schedule & conflict checks |
| `GET` | `/api/appointments/[id]` | Bearer | Fetch single appointment details |
| `PATCH` | `/api/appointments/[id]` | Bearer | Update appointment details or status |
| `GET` | `/api/appointments/available-slots` | Bearer | Get available time slots for a `doctor` and `date` (`YYYY-MM-DD`) |
| `POST` | `/api/user` | Bearer | Create a staff user |

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run ESLint
npm run lint
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
