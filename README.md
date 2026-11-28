# Library Management System

The existing React UI now reads and writes library data through the Express API. Login and registration go through Supabase Auth using backend-only `SUPABASE_URL` and `SUPABASE_ANON_KEY` settings. The PostgreSQL connection string remains in `backend/.env`; no database credentials are put in Vite code.

## Database schema

The existing Supabase migration is [`supabase/migrations/001_initial_lms_schema.sql`](supabase/migrations/001_initial_lms_schema.sql). It defines profiles, categories, books, physical book copies, borrowings, borrowing items, and fines, with RLS policies and indexes. This integration does not recreate the schema.

```mermaid
erDiagram
  auth_users ||--|| profiles : "id"
  categories ||--o{ books : contains
  books ||--o{ book_copies : owns
  profiles ||--o{ borrowings : makes
  borrowings ||--|{ borrowing_items : contains
  book_copies ||--o{ borrowing_items : history
  borrowings ||--o{ fines : incurs
  profiles ||--o{ fines : owes
```

## Configure and run

Copy `backend/.env.example` to `backend/.env` if needed. Configure `DATABASE_URL`, `SUPABASE_URL`, and `SUPABASE_ANON_KEY` there. `SUPABASE_ANON_KEY` is the project's public anon/publishable key used by the backend to verify Auth sessions; never use a service role key in the frontend. `DATABASE_URL` stays server-side.

Install dependencies when setting up a fresh checkout or after dependency changes:

```powershell
npm install
npm install --prefix backend
```

Start the backend and frontend together from the project root:

```powershell
npm run dev:all
```

<<<<<<< HEAD
In development, Vite proxies `/api` requests to `http://127.0.0.1:5000`, keeping browser requests same-origin and avoiding CORS and localhost address-family issues. If deploying the frontend separately, set the public `VITE_API_URL` variable to the API origin and configure the backend `CLIENT_ORIGIN` to match. Create member accounts from the registration page. Staff roles must be assigned to the Auth-linked profile by an administrator; public registration always creates the `member` role.
=======
The command starts Express on port 5000 and Vite on port 5173. In development, the frontend uses relative `/api` URLs and Vite proxies them to `http://127.0.0.1:5000`, keeping browser requests same-origin. Stop any existing dev server terminals before running it. If deploying the frontend separately, set the public `VITE_API_URL` variable to the API origin and configure the backend `CLIENT_ORIGIN` to match. Create member accounts from the registration page. Staff roles must be assigned to the Auth-linked profile by an administrator; public registration always creates the `member` role.
>>>>>>> main

## Connected features

- Member sign-in/registration, catalog browsing, book details, checkout, returns, borrowing history, profile name, and fines use live API data.
- Admin dashboard, books and inventory, member directory, borrowing history, returns, reports, and profile name use live API data.
- Book creation and copy-count updates run through database transactions. Checkout locks the selected copy; member checkout is capped at two active records. Return updates the borrowing and copy and creates a fine only when `FINE_PER_DAY` is configured above zero.
- The categories screen reads live category rows. Category create/update/delete routes exist, though the current screen is read-only.

The current schema has no member department, suspension state, avatar, or account deletion workflow. The UI therefore does not claim to persist those fields. Creating member logins remains part of public registration; the admin form cannot provision another Auth account. Admin password changes are not implemented in the API.

## Check connectivity

```powershell
Invoke-RestMethod http://localhost:5000/api/db-test
```

The response includes `success` and `server_time` when PostgreSQL is reachable. Authenticated API requests use Supabase access tokens; the frontend manages these sessions and sends the token automatically.
