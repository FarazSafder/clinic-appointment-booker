# PulseFlow — Clinic Appointment Booker

A full-stack clinic management and appointment booking web application built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Neon Serverless PostgreSQL** with **FHIR-aligned** patient and appointment resources.

## Features

- **Authentication & Session Management**
  - Staff login with `bcryptjs` password hashing and `jose` JWTs.
  - Short-lived **access tokens** (`Authorization: Bearer`) + long-lived **`httpOnly` refresh tokens** stored in PostgreSQL (`refresh_tokens`) with rotation on refresh.
  - Automatic `401` refresh-and-retry via Axios interceptors (`shared/lib/api-client.ts`) and API route protection via `proxy.ts`.
  - Token verification endpoint (`/api/auth/verify`) and session revocation when staff members are deactivated or deleted.
- **Appointment Management (`/appointments`)**
  - FHIR-aligned `appointments` + `appointment_participants` schema linking real `Patient` and `Practitioner` records.
  - Create and edit appointments with **debounced searchable Patient & Practitioner pickers** (locked patient on edit) and live doctor list filtering.
  - Status management (`Booked`, `Completed`, `Cancelled`) and optional **Reason for visit**.
  - Server-side validation for clinic hours (**9:00 AM – 5:00 PM PKT**, closed Sundays) and overlapping practitioner schedule conflicts.
  - Dynamic **Available Time Slots** (`/api/appointments/available-slots?doctor_id=&date=`) calculated per practitioner and date on a 15-minute grid.
- **Patient Management (`/patient`, `/patient/[id]`)**
  - 4-step **Create & Edit Patient** modal wizard (**Basic Info** → **Contact** → **Address** → **Additional Info**) using `react-hook-form` + `FormProvider` + `zod` and shadcn dropdown `Calendar` for Date of Birth and Deceased Date.
  - Auto-generated unique **MRN** (`MRN-YYYY-XXXXXX`) and FHIR `Patient` JSONB resource (`fhir_resource`).
  - Dedicated **Patient View (`/patient/[id]`)** page with summary KPIs, **Overview** tab, **Appointments** history tab, and inline **Edit Patient**.
  - Filter by **Gender** (`All`, `Male`, `Female`, `Other`), debounced search (name, phone, email, MRN), and soft-delete with confirmation dialog.
- **Staff Management (`/staff`, `/staff/[id]`)**
  - Normalized multi-role support (`roles` + `staff_roles` tables) for `Admin`, `Practitioner`, and `Frontdesk` with a multi-select role picker.
  - Dedicated **Staff View (`/staff/[id]`)** page with account metadata, role badges, quick **Activate / Deactivate** toggle, inline **Edit Staff**, and a **Practitioner Appointments** tab with clickable patient links.
  - Filter by **Role**, **Active Status**, and debounced search, plus soft-delete with confirmation dialog.
- **Shared UI & Dashboard Shell**
  - Flush `h-16` header with dynamic `Clinic / <Page>` breadcrumb and grouped sidebar navigation (`Overview`, `Patient Care`).
  - Reusable shared components in `shared/components/custom/`: `StatusFilter` (shadcn `Tabs`), `TableFooter` (record count + rows-per-page + pagination), `SearchFilter`, and `ConfirmDeleteDialog`.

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
│   ├── (secure)/(dashboard)/           # Protected dashboard shell
│   │   ├── appointments/               # /appointments
│   │   ├── patient/                    # /patient & /patient/[id]
│   │   └── staff/                      # /staff & /staff/[id]
│   └── api/
│       ├── appointments/               # GET, POST /api/appointments
│       │   ├── [id]/                   # GET, PATCH /api/appointments/:id
│       │   └── available-slots/        # GET /api/appointments/available-slots
│       ├── auth/                       # Login, refresh, verify, logout
│       ├── patient/                    # GET, POST /api/patient & [id] (GET, PATCH, DELETE)
│       ├── roles/                      # GET /api/roles
│       └── staff/                      # GET, POST /api/staff & [id] (GET, PATCH, DELETE)
├── features/
│   ├── public/auth/                    # Login form, auth hooks & services
│   └── secure/
│       ├── appointments/               # Table, filters, create/edit dialogs, skeletons
│       ├── dashboard/                  # Header, sidebar, user menu & logout
│       ├── patient/                    # Table, 4-step create/edit forms, detail view, skeletons
│       └── staff/                      # Table, create/edit forms, detail view, skeletons
├── shared/
│   ├── components/
│   │   ├── custom/                     # StatusFilter, SearchFilter, TableFooter, ConfirmDeleteDialog, Pagination
│   │   └── ui/                         # shadcn/ui primitives
│   └── lib/                            # Axios client, Neon DB client, JWT helpers
├── store/                              # Redux store & user slice
└── proxy.ts                            # API route authentication guard
```

## Database Tables (Neon PostgreSQL)

- `staff` — Staff accounts (`first_name`, `middle_name`, `last_name`, `email`, `phone`, `employee_id`, `is_active`, `deleted_at`)
- `roles` — Predefined roles (`Admin`, `Practitioner`, `Frontdesk`)
- `staff_roles` — Many-to-many junction (`staff_id`, `role_id`)
- `refresh_tokens` — Rotating refresh tokens per staff member
- `patients` — Patient records (`mrn`, `fhir_id`, demographics, address, `marital_status`, `deceased`, `deceased_datetime`, `fhir_resource`, `deleted_at`)
- `appointments` — FHIR-aligned appointments (`fhir_id`, `status` in `booked | completed | cancelled`, `start_time`, `end_time`, `minutes_duration`, `description`, `fhir_resource`)
- `appointment_participants` — Links `Patient` and `Practitioner` actors to appointments

## Environment Variables

Create a `.env` file in the project root with the following variables:

```env
DATABASE_URL=your_neon_postgres_connection_string

NEXT_PUBLIC_API_BASE_URL=/api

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
| `GET` | `/api/appointments` | Bearer | Paginated & filtered appointments (`page`, `limit`, `status`, `doctor`, `date`, `search`) |
| `POST` | `/api/appointments` | Bearer | Create appointment for `patient_id` & `doctor_id` with conflict checks |
| `GET` | `/api/appointments/[id]` | Bearer | Fetch single appointment with linked patient & doctor details |
| `PATCH` | `/api/appointments/[id]` | Bearer | Update appointment schedule, doctor, reason, or status |
| `GET` | `/api/appointments/available-slots` | Bearer | Available 15-min time slots for `doctor_id` and `date` (`YYYY-MM-DD`) |
| `GET` | `/api/patient` | Bearer | Paginated & filtered patients (`page`, `limit`, `gender`, `search`) |
| `POST` | `/api/patient` | Bearer | Register a new patient with auto-generated MRN & FHIR JSONB |
| `GET` | `/api/patient/[id]` | Bearer | Fetch patient details + linked appointment history |
| `PATCH` | `/api/patient/[id]` | Bearer | Update patient details and refresh `fhir_resource` |
| `DELETE` | `/api/patient/[id]` | Bearer | Soft-delete a patient (`deleted_at = NOW()`) |
| `GET` | `/api/staff` | Bearer | Paginated & filtered staff (`page`, `limit`, `role`, `is_active`, `search`) |
| `POST` | `/api/staff` | Bearer | Create staff member with multiple roles (`roles[]`) |
| `GET` | `/api/staff/[id]` | Bearer | Fetch staff profile, roles, and linked practitioner appointments |
| `PATCH` | `/api/staff/[id]` | Bearer | Update staff details, roles, password, or active status |
| `DELETE` | `/api/staff/[id]` | Bearer | Soft-delete staff member and revoke active refresh tokens |
| `GET` | `/api/roles` | Bearer | List predefined staff roles from `roles` table |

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
