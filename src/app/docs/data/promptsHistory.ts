import type { EngineeringDoc } from './types';

export const promptsHistoryDoc: EngineeringDoc = {
  id: 'prompts',
  title: 'Context & Prompts History',
  shortTitle: 'Context & Prompts',
  subtitle:
    'Complete project context, strict zero-bloat engineering constraints, repository evolution from monorepo to decoupled cloud production, and all 24 build & refinement prompts.',
  version: 'v1.0 → v3.0',
  lastUpdated: 'Nov 2026',
  audience: 'Engineering & Product Stakeholders',
  metadata: [
    { label: 'Evolution', value: 'Monorepo -> 2-Repo Prod' },
    { label: 'Build Phases', value: '24 Total (v1.0–v3.0 + UI Overhaul)' },
    { label: 'Schema Scale', value: '5 Tables (v1) -> 10 Tables (v2)' },
    { label: 'Core Rule', value: 'Zero Bloat · Raw SQL · Native RHF' },
  ],
  sections: [
    {
      id: 'project-dev-context',
      title: 'Project & Development Context',
      summary:
        'Business model, strict zero-bloat stack boundaries, and evolution from a single monorepo to decoupled Vercel + Render production repositories.',
      blocks: [
        {
          type: 'subsection',
          title: '1.1 Business Model & Core Concept',
          blocks: [
            {
              type: 'prose',
              paragraphs: [
                'Personal study-space library managing **20 standardized individual cubicles (`C1` through `C20`)** with amenities (Wi-Fi, AC, desk space). Students bring their own study materials (**BYOM**) and reserve dedicated, time-slotted cubicles rather than borrowing physical books.',
              ],
            },
            {
              type: 'table',
              table: {
                caption:
                  'Subscription Tiers (INR, manual renewal with planned 5-day expiry reminder). Full Day runs 08:00 AM – 08:00 PM, First Half runs 08:00 AM – 02:00 PM, and Second Half runs 02:00 PM – 08:00 PM.',
                headers: ['Tier', 'Duration', 'Shift', 'Price (INR)', 'Start Time', 'End Time'],
                rows: [
                  { cells: ['Daily — Full Day', '1 Day', 'Full Day (`full`)', { text: '₹180.00', mono: true }, { text: '08:00 AM', mono: true }, { text: '08:00 PM', mono: true }] },
                  { cells: ['Weekly — First Half', '7 Days', 'First Half (`first_half`)', { text: '₹550.00', mono: true }, { text: '08:00 AM', mono: true }, { text: '02:00 PM', mono: true }] },
                  { cells: ['Weekly — Second Half', '7 Days', 'Second Half (`second_half`)', { text: '₹550.00', mono: true }, { text: '02:00 PM', mono: true }, { text: '08:00 PM', mono: true }] },
                  { cells: ['Weekly — Full Day', '7 Days', 'Full Day (`full`)', { text: '₹1,050.00', mono: true }, { text: '08:00 AM', mono: true }, { text: '08:00 PM', mono: true }] },
                  { cells: ['Monthly — First Half', '30 Days', 'First Half (`first_half`)', { text: '₹1,800.00', mono: true }, { text: '08:00 AM', mono: true }, { text: '02:00 PM', mono: true }] },
                  { cells: ['Monthly — Second Half', '30 Days', 'Second Half (`second_half`)', { text: '₹1,800.00', mono: true }, { text: '02:00 PM', mono: true }, { text: '08:00 PM', mono: true }] },
                  { cells: ['Monthly — Full Day', '30 Days', 'Full Day (`full`)', { text: '₹3,500.00', mono: true }, { text: '08:00 AM', mono: true }, { text: '08:00 PM', mono: true }] },
                ],
              },
            },
            {
              type: 'callout',
              callout: {
                variant: 'note',
                title: 'Manual Renewal & Planned Reminder',
                badge: { label: 'Planned', tone: 'planned' },
                body: 'All tiers operate on manual renewal; automated 5-day expiry reminder notifications remain **Planned** for a future release.',
              },
            },
          ],
        },
        {
          type: 'subsection',
          title: '1.2 Tech Stack & Strict Engineering Constraints',
          blocks: [
            {
              type: 'list',
              list: {
                items: [
                  {
                    label: 'Frontend (initially `/frontend`, later `study-space-frontend`)',
                    text: 'Next.js (App Router, TypeScript), Tailwind CSS v4 (`@tailwindcss/postcss`, preserving `@plugin "tailwindcss-animate";` in `src/app/globals.css`), Shadcn UI (Preset `b6a2WHJ20`), Geist & Geist Mono typography, `next-themes` (Light/Dark/System), `react-hook-form` (native validation rules only), Axios singleton (`ApiClient` in `src/lib/api.ts` reading `NEXT_PUBLIC_API_URL`), and `react-hot-toast`.',
                  },
                  {
                    label: 'Backend (initially `/backend`, later `study-space-backend`)',
                    text: 'Node.js, Express.js, TypeScript (migrated from `ts-node-dev` to `tsx`), `mysql2/promise` (raw parameterized SQL & ACID transactions with `SELECT ... FOR UPDATE`), `jsonwebtoken`, `bcrypt`, and Resend REST API via Node built-in `fetch` (no `resend` npm package).',
                  },
                  {
                    label: 'Strict Zero-Bloat Constraints',
                    text: '**NO ORMs** (Prisma, TypeORM, Sequelize), **NO Zod** (`zod` or `@hookform/resolvers`), and **NO unrequested packages**.',
                  },
                ],
              },
            },
          ],
        },
        {
          type: 'subsection',
          title: '1.3 Repository Evolution & Cloud Deployment Architecture',
          blocks: [
            {
              type: 'list',
              list: {
                items: [
                  {
                    label: 'Initial Build (`v1.0`–`v2.0`)',
                    text: 'Monorepo under `library-management/` with root `package.json` (`concurrently`), `specs.md`, `/frontend`, and `/backend`.',
                  },
                  {
                    label: 'Production Topology (`v3.0`)',
                    text: 'Two independent GitHub repositories ([study-space-frontend](https://github.com/Abhishek-Kujur/study-space-frontend) deployed on **Vercel**, [study-space-backend](https://github.com/Abhishek-Kujur/study-space-backend) deployed on **Render Singapore**) coordinated locally under a parent workspace (`study-space/`) with domain specs (`frontend-specs.md` and `backend-specs.md`), backed by **Managed MySQL 8** (Singapore region, `DB_SSL=true`).',
                  },
                  {
                    label: '10-Table MySQL Schema',
                    text: '`v1.0` core 5 tables (`users`, `seats`, `pricing_plans`, `subscriptions`, `seat_allocations`) + `v2.0` expansion 5 tables (`password_resets`, `library_closures`, `wallet_transactions`, `notices`, `maintenance_requests`).',
                  },
                ],
              },
            },
          ],
        },
      ],
    },
    {
      id: 'v1-foundation',
      title: 'v1.0 Foundation Prompts (Steps 1–5)',
      summary:
        'Verbatim prompts from the initial monorepo scaffold, 5-table schema, auth/RBAC, ACID booking engine, and Next.js integration.',
      blocks: [
        {
          type: 'prompts',
          items: [
            {
              id: 'prompt-1',
              version: 'v1.0',
              orderLabel: 'Step 1',
              phase: 'Monorepo Initialization',
              title: 'Step 1: Monorepo Initialization',
              summary: 'Prompt 1 of 18 · Scaffolds /frontend, /backend, Express + MySQL pool, and root package.json.',
              promptText: `Read the specs.md file in this directory. We are building this app using a monorepo structure from scratch. Execute the following initialization steps exactly as written:
1. Create a /frontend directory and initialize a Next.js project inside it using TypeScript, Tailwind CSS, the App Router, and explicitly enable the src directory. Add Shadcn UI to the dependencies.
2. Create a /backend directory and initialize a Node.js/Express project using TypeScript. Install mysql2, express, jsonwebtoken, bcrypt, and dotenv.
3. In the backend, set up a basic Express server in index.ts and configure a MySQL connection pool in a separate db.ts file using environment variables.
4. Create a .env.example file in the backend with the required database connection strings and JWT secrets.
5. Initialize a root package.json to manage concurrent scripts (e.g., a single command to start both frontend and backend).
6. Output a summary of the folder structure and let me know when it is ready for the database schema generation.`,
              decisions: [
                'Created monorepo layout with separate /frontend and /backend dependencies.',
                'Configured Express entry (index.ts) and mysql2/promise connection pool (db.ts).',
              ],
              filesTouched: ['package.json', 'backend/src/index.ts', 'backend/src/db.ts', 'backend/.env.example'],
              defaultOpen: true,
            },
            {
              id: 'prompt-2',
              version: 'v1.0',
              orderLabel: 'Step 2',
              phase: 'Database Schema Generation',
              title: 'Step 2: Database Schema Generation',
              summary: 'Prompt 2 of 18 · Generates backend/schema.sql for the 5 baseline tables and C1–C20 / pricing seeds.',
              promptText: `The backend/.env file is now configured and the library_management MySQL database is live.
Please proceed with Item 2 (Database Design) under #Action in specs.md. Create backend/schema.sql containing the raw MySQL statements for the following tables, ensuring proper foreign keys, cascading rules, and indexes:
1. users: id, name, email (UNIQUE), password_hash, role (ENUM('admin', 'manager', 'student')), status (ENUM('active', 'inactive', 'blacklisted') DEFAULT 'inactive'), and timestamps.
2. seats: id, seat_identifier (e.g., 'C1', 'C2', UNIQUE), is_operational (BOOLEAN DEFAULT TRUE), and timestamps. Include INSERT seed statements for 20 cubicles (C1 through C20).
3. pricing_plans: id, name, duration_type (ENUM('daily', 'weekly', 'monthly')), shift_type (ENUM('full', 'first_half', 'second_half')), price (DECIMAL(10, 2)), and timestamps. Include INSERT seed statements for the pricing plans defined in specs.md (Daily Full: 180, Weekly Full: 1050, Weekly First Half: 500, Weekly Second Half: 500, Monthly Full: 3500, Monthly First Half: 1800, Monthly Second Half: 1800).
4. subscriptions: id, user_id, seat_id, pricing_plan_id, start_date (DATE), end_date (DATE), shift (ENUM('full', 'first_half', 'second_half')), payment_status (ENUM('pending', 'completed')), and timestamps.
5. seat_allocations: The core collision-detection table. Includes id, seat_id, subscription_id, allocation_date (DATE), and shift (ENUM('full', 'first_half', 'second_half')). Add a UNIQUE constraint on (seat_id, allocation_date, shift).
Finally, add a script (npm run db:init) in backend/package.json that executes backend/schema.sql against our configured MySQL database, run it to create and seed the tables, and explain how we will prevent a 'full' shift and a 'first_half'/'second_half' shift from overlapping on the same seat and date.`,
              decisions: [
                'Created 5 baseline InnoDB tables with UNIQUE uq_seat_date_shift(seat_id, allocation_date, shift).',
                'Seeded C1–C20 cubicles and 7 INR pricing plans.',
              ],
              filesTouched: ['backend/schema.sql', 'backend/package.json'],
            },
            {
              id: 'prompt-3',
              version: 'v1.0',
              orderLabel: 'Step 3',
              phase: 'Authentication & RBAC',
              title: 'Step 3: Authentication & RBAC',
              summary: 'Prompt 3 of 18 · Builds authenticate/authorizeRoles middleware, auth routes, and admin seed.',
              promptText: `Please proceed with Item 3 (Authentication & RBAC) under #Action in specs.md. Build the Express authentication system and role-based middleware in /backend/src using native TypeScript validation. Do not install any new dependencies.
1. Auth Middleware (src/middleware/auth.ts):
   - authenticate: Verifies the Bearer JWT token from the Authorization header and attaches the user payload (id, role, status) to req.user. If the user's status in the database or token is 'blacklisted', immediately return 403 Forbidden.
   - authorizeRoles(...allowedRoles): Middleware factory that checks if req.user.role is included in allowedRoles, returning 403 Forbidden if not.
2. Auth Routes & Controllers (src/routes/auth.ts & src/controllers/authController.ts):
   - POST /api/auth/register: Public endpoint for Student registration (name, email, password). Validate fields manually, hash the password with bcrypt, and insert with role = 'student' and status = 'inactive'. Return a signed JWT and basic user info.
   - POST /api/auth/login: Public endpoint (email, password). Verify credentials with bcrypt. If user.status === 'blacklisted', reject login with 403 Forbidden ("Account has been blacklisted"). Note: Users with status === 'inactive' ARE allowed to log in. Return a signed JWT and user details.
   - GET /api/auth/me: Protected route (authenticate) that returns the current logged-in user's profile (excluding password_hash).
3. Admin User Management Route:
   - POST /api/auth/register-manager: Protected by authenticate and authorizeRoles('admin'). Allows an Admin to create a manager account (role = 'manager', status = 'active').
4. Seed Default Admin:
   - Update backend/scripts/db-init.js to seed 1 default Admin user (e.g., admin@library.com / Admin@123 with a valid bcrypt hash, role = 'admin', status = 'active') so we can test Admin routes immediately.
Wire the auth routes into src/index.ts under /api/auth and output a summary of the endpoints and the seeded Admin test credentials once complete.`,
              decisions: [
                'Implemented JWT + live MySQL status check in authenticate middleware.',
                'Added manual TypeScript input validation and 12-round bcrypt hashing.',
              ],
              filesTouched: ['src/middleware/auth.ts', 'src/routes/auth.ts', 'src/controllers/authController.ts', 'scripts/db-init.js'],
            },
            {
              id: 'prompt-4',
              version: 'v1.0',
              orderLabel: 'Step 4',
              phase: 'Booking Engine',
              title: 'Step 4: Booking Engine',
              summary: 'Prompt 4 of 18 · Implements seat availability, transactional bookings, and booking listings.',
              promptText: `Please proceed with Item 4 (Booking Engine) under #Action in specs.md. Build the seat and booking controllers in /backend/src using native TypeScript validation and the existing mysql2 pool. Do not install any new dependencies.
1. Seat Availability (GET /api/seats/availability):
   - Query Params: start_date, end_date, shift (full, first_half, second_half).
   - Logic: Return all is_operational = TRUE seats that DO NOT have a conflicting booking in the seat_allocations table for any day within the requested date range. Remember the shift overlap rules: full blocks everything; first_half/second_half block full and exact matches, but allow the opposite half-day.
2. Create Booking (POST /api/bookings):
   - Protected: authenticate (Students/Managers/Admins).
   - Body: seat_id, pricing_plan_id, start_date, end_date, shift.
   - Logic:
     - MUST use a MySQL Transaction (connection.beginTransaction()).
     - Run a strict overlap check on seat_allocations for the requested seat, dates, and shift. If a conflict exists, rollback() and return 409 Conflict.
     - Insert the new record into subscriptions (default payment_status to 'completed' for now to simulate a successful purchase).
     - Generate an array of dates from start_date to end_date inclusive. Insert a row into seat_allocations for each day in that range, linked to the subscription_id.
     - commit() the transaction. Return the subscription details.
3. View Bookings:
   - GET /api/bookings/my: Protected by authenticate. Returns all subscriptions for req.user.id, JOINed with the pricing_plans and seats data.
   - GET /api/bookings: Protected by authenticate and authorizeRoles('manager', 'admin'). Returns all subscriptions in the system, ordered by newest first.
Wire these routes into src/index.ts under /api/seats and /api/bookings. Output a summary of the routes and the SQL logic used for the transaction and collision detection once complete.`,
              decisions: [
                'Wrapped booking creation in a MySQL transaction with shift collision checks.',
                'Added /api/seats/availability and /api/bookings endpoints.',
              ],
              filesTouched: ['src/controllers/seatController.ts', 'src/controllers/bookingController.ts', 'src/routes/seats.ts', 'src/routes/bookings.ts'],
            },
            {
              id: 'prompt-5',
              version: 'v1.0',
              orderLabel: 'Step 5',
              phase: 'Frontend Integration',
              title: 'Step 5: Frontend Integration',
              summary: 'Prompt 5 of 18 · Builds AuthContext, login/register pages, student dashboard, and admin dashboard.',
              promptText: `Please proceed with Item 5 (Frontend Integration) under #Action in specs.md. Build the Next.js App Router frontend in /frontend. Stick strictly to our dependency boundaries: use Shadcn UI (you are cleared to use its Date Picker with react-day-picker and date-fns), Tailwind CSS, lucide-react, and install react-hot-toast for notifications. Do NOT install Zod; use native HTML/JS validation for all forms.
1. API & Auth Foundation:
   - Create an API client (src/lib/api.ts) using native fetch that automatically attaches the Bearer token from localStorage (or cookies) to all requests.
   - Create src/context/AuthContext.tsx to manage authentication state (user, token, login(), logout()). Fetch GET /api/auth/me on initial load to restore the session.
   - Add the Toaster from react-hot-toast into the main app/layout.tsx so toast notifications work globally.
2. Authentication Pages:
   - app/(auth)/login/page.tsx: Login form. On success, trigger a success toast and redirect based on role (Admin/Manager to /admin, Student to /dashboard).
   - app/(auth)/register/page.tsx: Student registration form. On success, trigger a success toast.
3. Student Dashboard (app/(dashboard)/dashboard/page.tsx):
   - Fetch and display the student's active booking (GET /api/bookings/my).
   - Build a seat booking interface: Use the Shadcn Date Picker for start and end dates, a shift selector, and a visual grid of seats fetching GET /api/seats/availability.
   - Wire up the booking submission to POST /api/bookings and show toast notifications for success or conflict errors.
4. Admin/Manager Dashboard (app/(dashboard)/admin/page.tsx):
   - Protected route (redirect non-admins/managers).
   - Display a table of all subscriptions (GET /api/bookings).
   - For Admins, include a small form to create new Library Managers (POST /api/auth/register-manager).
Please output a summary of the frontend structure, the Shadcn components installed, and any instructions for running the Next.js dev server once complete.`,
              decisions: [
                'Integrated Next.js App Router auth pages, student booking grid, and initial admin view.',
                'Kept Zod excluded and wired react-hot-toast globally.',
              ],
              filesTouched: ['src/lib/api.ts', 'src/context/AuthContext.tsx', 'src/app/(auth)/login/page.tsx', 'src/app/(dashboard)/dashboard/page.tsx', 'src/app/(dashboard)/admin/page.tsx'],
            },
          ],
        },
      ],
    },
    {
      id: 'v2-expansion',
      title: 'v2.0 Operational Expansion Prompts (Phases 1–3)',
      summary:
        'Verbatim prompts expanding the backend to 10 tables, applying Shadcn preset b6a2WHJ20 + Dark Mode, and building the full /admin portal and /docs hub.',
      blocks: [
        {
          type: 'prompts',
          items: [
            {
              id: 'prompt-6',
              version: 'v2.0',
              orderLabel: 'Phase 1',
              phase: 'Backend & Database Expansion',
              title: 'Phase 1: Backend & Database Expansion',
              summary: 'Prompt 6 of 18 · Expands backend to 10 MySQL tables, closures auto-credits, wallet payouts, reassignment, maintenance, and notices.',
              promptText: `Project Context & Task (Phase 1 — Backend & Database): First, read specs.md in the project root thoroughly—it is the single source of truth for our database schema, RBAC hierarchy, wallet/refund math, and API contracts.
Implement Phase 1 in the /backend directory (Express + TypeScript via tsx + mysql2/promise). Follow all dependency constraints in specs.md strictly (do NOT install Zod or any ORM).
1. Database Migrations & Seed Updates:
   - Create/update an idempotent initialization or migration script so all 10 tables defined in Section 3 of specs.md (users, pricing_plans, seats, subscriptions, seat_allocations, password_resets, library_closures, wallet_transactions, notices, maintenance_requests) exist with their exact columns, foreign keys, and default values.
   - Seed realistic start_time and end_time values on pricing_plans.
   - Ensure the authentication middleware rejects users where status === 'blacklisted' or deleted_at IS NOT NULL.
2. Implement All Backend Routes & Transactions (Per Sections 2 & 4 of specs.md):
   - Password Recovery: POST /api/auth/forgot-password (generates token in password_resets with 1-hour expiry and logs http://localhost:3000/reset-password?token=<token> to the backend console; always returns 200) and POST /api/auth/reset-password.
   - User Management & RBAC: GET /api/users (?role=student or ?role=staff, excluding deleted_at IS NOT NULL), GET /api/users/:id/history (profile, registration date, wallet balance, full subscription history), PATCH /api/users/:id/status (enforcing the exact Manager vs. Admin blacklisting/un-blacklisting matrix and self-action guard), and DELETE /api/users/:id (Admin-only soft-delete via deleted_at = NOW()).
   - Library Closures, Auto-Credits & Refund Payouts: GET /api/closures, POST /api/closures (ACID transaction inserting closure dates, deleting matching seat_allocations, crediting users.credit_balance using R_daily or R_daily/2, and logging 'closure_credit' in wallet_transactions), GET /api/wallet/my, POST /api/wallet/redeem (deducts full credit_balance > 0 into a 'pending_payout' transaction), GET /api/wallet/payouts, and PATCH /api/wallet/payouts/:id ('completed' or 'rejected' with balance restoration).
   - Booking Restrictions, Reassignment & Operations:
     - Enforce student-only access on POST /api/bookings and GET /api/bookings/my (403 for staff).
     - Block bookings overlapping library_closures (409) and support optional use_wallet_credit: true inside the booking transaction.
     - GET /api/pricing-plans & PATCH /api/pricing-plans/:id (Admin-only price and shift timing updates).
     - PATCH /api/seats/:id/operational and POST /api/bookings/:id/reassign (ACID transaction moving future allocations >= CURDATE() to a conflict-free operational seat).
     - POST /api/maintenance, GET /api/maintenance, PATCH /api/maintenance/:id/resolve, and POST/GET/DELETE /api/notices (supporting global target_user_id = NULL and user-tagged notices).
Run the database setup/migration, verify TypeScript compiles cleanly with zero errors, and run automated smoke tests verifying all new endpoints and RBAC rules. Do not modify /frontend yet.`,
              decisions: [
                'Created idempotent migrate.ts and seed.ts scripts for all 10 tables.',
                'Added closures auto-credit, wallet payouts, seat reassignment, maintenance, notices, and smoke tests.',
              ],
              filesTouched: ['src/scripts/migrate.ts', 'src/scripts/seed.ts', 'src/controllers/closuresController.ts', 'src/controllers/walletController.ts', 'tests/smoke.ts'],
            },
            {
              id: 'prompt-7',
              version: 'v2.0',
              orderLabel: 'Phase 2',
              phase: 'Frontend Theme, Shell & Student UX',
              title: 'Phase 2: Frontend Theme, Global Shell, Auth Recovery & Student Dashboard',
              summary: 'Prompt 7 of 18 · Applies Shadcn preset b6a2WHJ20, next-themes, Navbar/Footer, auth recovery pages, and student wallet/notices/maintenance UI.',
              promptText: `Project Context & Task (Phase 2 — Frontend Theme, Global Shell, Auth Recovery & Student Dashboard): First, read specs.md in the root directory thoroughly—it is our single source of truth for UI architecture, RBAC redirects, wallet credit deduction, and API endpoints.
Implement Phase 2 in the /frontend directory (Next.js App Router + Tailwind CSS v4 + Shadcn UI).
Strict Dependency Rules:
- You may install next-themes and run the Shadcn preset command below, but do NOT install zod or @hookform/resolvers under any circumstances.
- All forms must use react-hook-form with native validation rules (required, minLength, pattern) and Shadcn <Form> components.
- All HTTP requests must go through the existing Axios singleton class in src/lib/api.ts.
- Do not modify /backend.
1. Apply Shadcn Preset & Light/Dark Mode:
   - Inside /frontend, run npx shadcn@latest apply --preset b6a2WHJ20.
   - Crucial Post-Check: Inspect src/app/globals.css immediately afterward and verify that @plugin "tailwindcss-animate"; is still intact so Tailwind v4 animations do not break.
   - Install next-themes (npm install next-themes). Configure ThemeProvider (attribute="class", defaultTheme="system", enableSystem) in src/components/Providers.tsx and add suppressHydrationWarning to <html> in src/app/layout.tsx.
2. Global Header & Footer:
   - Create/update src/components/Navbar.tsx as a persistent global header across all routes: brand logo/title linking to /, role-aware navigation (Book / Dashboard for student only, Operations Portal /admin for manager/admin only, Documentation /docs for everyone), Light/Dark/System theme toggle button, and Login/Register or User Badge + Logout button.
   - Create src/components/Footer.tsx (library operating hours, quick navigation links, copyright) and structure src/app/layout.tsx with min-h-screen flex flex-col so the footer stays pinned to the bottom.
3. Forgot & Reset Password Flows:
   - Add a "Forgot password?" link on src/app/(auth)/login/page.tsx.
   - Create src/app/(auth)/forgot-password/page.tsx: RHF email form calling POST /api/auth/forgot-password with toast feedback instructing the user to check the backend console for the reset link (per Option A in specs.md).
   - Create src/app/(auth)/reset-password/page.tsx: Reads ?token=... from URL search params (wrap in <Suspense> for Next.js App Router static build compatibility), RHF form for new_password + confirm_password, calls POST /api/auth/reset-password, and redirects to /login on success.
4. Student Dashboard Upgrades (src/app/(dashboard)/dashboard/page.tsx):
   - Staff Guard: If user.role === 'admin' or user.role === 'manager', immediately redirect to /admin.
   - Plan Names & Shift Hours: Display descriptive plan name, shift hours (start_time - end_time), and price instead of raw IDs.
   - Instant Seat Grid Refresh: Immediately re-fetch seat availability and user bookings inside onSuccess of POST /api/bookings; clearly mark closed dates (GET /api/closures) or non-operational seats (is_operational === false).
   - Wallet Balance, Checkout Deduction & Refund Redemption: Fetch GET /api/wallet/my, add "Use Wallet Credit" checkbox, and add "Request Refund / Cash Out" button calling POST /api/wallet/redeem.
   - Notices Feed & Maintenance Request: Fetch GET /api/notices and add "Report Cubicle Issue" modal calling POST /api/maintenance.
5. Verify Build & Provide Summary:
   - Run npm run build in /frontend and ensure TypeScript compilation and Next.js static page generation succeed with zero errors. Output a clear, bulleted summary.`,
              decisions: [
                'Applied Shadcn preset b6a2WHJ20 and preserved @plugin "tailwindcss-animate"; in globals.css.',
                'Added global Navbar/Footer, next-themes switching, recovery pages, and student wallet/notices/maintenance workflows.',
              ],
              filesTouched: ['src/app/globals.css', 'src/components/Providers.tsx', 'src/components/Navbar.tsx', 'src/components/Footer.tsx', 'src/app/(auth)/forgot-password/page.tsx', 'src/app/(auth)/reset-password/page.tsx'],
            },
            {
              id: 'prompt-8',
              version: 'v2.0',
              orderLabel: 'Phase 3',
              phase: 'Staff Operations Portal & Docs',
              title: 'Phase 3: Staff Operations Portal, Built-in Engineering Docs & Final Alignment',
              summary: 'Prompt 8 of 18 · Fixes 3 backend read-access gaps, builds 5-tab /admin portal, and adds /docs + home CTA.',
              promptText: `Project Context & Task (Phase 3 — Staff Operations Portal, Built-in Engineering Docs & Final Backend/Frontend Alignment): First, read specs.md in the root directory thoroughly—it is our single source of truth for RBAC permissions, database schema, operational workflows, and documentation structure.
Strict Rules: NO Zod, NO @hookform/resolvers, and NO ORMs. Use react-hook-form native validation rules and the Axios singleton in src/lib/api.ts. Ensure @plugin "tailwindcss-animate"; remains intact in src/app/globals.css.
1. Fix the 3 Minor Backend Read-Access Gaps Surfaced in Phase 2 (/backend):
   - GET /api/wallet/my (walletController.ts & routes/wallet.ts): Expose GET /api/wallet/my for student users returning { credit_balance, transactions }; update dashboard/page.tsx to call GET /api/wallet/my directly.
   - GET /api/closures (routes/closures.ts): Allow authenticated student, manager, and admin roles to read GET /api/closures.
   - GET /api/seats (routes/seats.ts): Allow authenticated student, manager, and admin roles to read GET /api/seats.
2. Complete Admin & Manager Operations Portal (src/app/(dashboard)/admin/page.tsx):
   - Role Guard: Redirect student users to /dashboard. Conditionally render Admin-only controls when user.role === 'admin'.
   - Tab 1 — Students & Staff Directory (Students table + Student Details Modal + Blacklist/Un-blacklist/Soft-Delete; Admin-only Staff table + Create Manager form).
   - Tab 2 — Library Closures & Refund Payouts (Closures manager + Pending Refund Payouts queue with Mark Paid / Reject).
   - Tab 3 — Cubicles, Reassignment & Maintenance (Cubicle Grid C1–C20 toggle, Seat Reassignment tool, Maintenance Requests queue).
   - Tab 4 — Notices Publisher (Global or student-tagged notices + Delete).
   - Tab 5 — Pricing Plans & Shift Timings (Admin-only inline editor for price, start_time, end_time).
3. Home Page Entry & Comprehensive Built-in Documentation (src/app/page.tsx & src/app/docs/page.tsx):
   - Prominent "System Architecture & Documentation" card on / linking to /docs.
   - Multi-tab engineering documentation hub separated into Frontend Architecture, Backend & Database Architecture, and Build Strategy & Prompts.
4. Final Verification & Summary:
   - Run npm run build in both /backend and /frontend and provide a clear bulleted summary.`,
              decisions: [
                'Aligned GET /api/wallet/my, GET /api/closures, and GET /api/seats permissions.',
                'Built complete 5-tab /admin operations portal and initial /docs architecture hub.',
              ],
              filesTouched: ['src/app/(dashboard)/admin/page.tsx', 'src/app/page.tsx', 'src/app/docs/page.tsx'],
            },
          ],
        },
      ],
    },
    {
      id: 'v3-upgrades',
      title: 'v3.0 Upgrades & Production Readiness Prompts (Phases 4–7)',
      summary:
        'Verbatim prompts for upcoming passes, change-seat/change-password, closure-skipping end dates, 15-min Resend password reset, and Render/MySQL SSL readiness.',
      blocks: [
        {
          type: 'prompts',
          items: [
            {
              id: 'prompt-9',
              version: 'v3.0',
              orderLabel: 'Phase 4',
              phase: 'Upcoming Passes, Change Password & Seat Change',
              title: 'Phase 4: Upcoming Subscriptions, Change Password, Student Seat Change & Cubicle Filters',
              summary: 'Prompt 9 of 18 · Adds POST /api/auth/change-password, date/shift-aware /api/seats, student change-seat, Upcoming passes, and /admin filters.',
              promptText: `Task — Upcoming Subscriptions, Change Password (All Roles), Student Seat Change & Cubicles/Maintenance Upgrades:
Read specs.md first. Implement the following changes strictly following project rules (NO Zod, NO @hookform/resolvers, NO ORMs; use mysql2/promise parameterized SQL/transactions and apiClient in frontend/src/lib/api.ts).
1. Backend (/backend):
   - Change Password (POST /api/auth/change-password): Protected by authenticate; verifies currentPassword via bcrypt.compare (401 on mismatch), enforces newPassword.length >= 8 and newPassword !== currentPassword, hashes and updates users.password_hash.
   - Date- & Shift-Aware Cubicles Endpoint (GET /api/seats): Supports ?date=YYYY-MM-DD&shift=all|full|first_half|second_half, returning each cubicle plus matching allocations joined with subscriptions and users.
   - Student Self-Service Seat Change (POST /api/bookings/:id/change-seat): Protected by authenticate + authorizeRoles('student'); verifies ownership and is_operational = TRUE; runs FOR UPDATE collision lock for allocation_date >= CURDATE() and updates seat_allocations and subscriptions.seat_id atomically.
2. Student Dashboard (frontend/src/app/(dashboard)/dashboard/page.tsx):
   - Match currentSubscription strictly by start_date <= today && end_date >= today; add Upcoming Subscriptions section (start_date > today, sorted ASC); keep past bookings in Subscription History; add Change Seat button and modal on active/upcoming cards.
3. Change Password Modal (All Accounts: Student, Manager, Admin): Reusable RHF modal accessible from Navbar.
4. Admin & Manager Dashboard — Cubicles & Maintenance Tab (frontend/src/app/(dashboard)/admin/page.tsx): Add Date selector, Shift filter, Search input, and Sort selector displaying occupant name/email, shift, and full duration.
5. Verification: Run npm run build in both /backend and /frontend, confirm @plugin "tailwindcss-animate"; remains in globals.css, and output a summary.`,
              decisions: [
                'Partitioned passes into Current Active, Upcoming Subscriptions, and History.',
                'Added ChangePasswordModal for all roles and self-service Change Seat with ACID locks.',
              ],
              filesTouched: ['src/components/ChangePasswordModal.tsx', 'src/controllers/bookingController.ts', 'src/app/(dashboard)/dashboard/page.tsx', 'src/app/(dashboard)/admin/page.tsx'],
            },
            {
              id: 'prompt-10',
              version: 'v3.0',
              orderLabel: 'Phase 5',
              phase: 'Closure-Skipping end_date & Red Calendar Dates',
              title: 'Phase 5: Auto-Calculate Read-Only end_date, Closure Skipping & Red Closed Dates',
              summary: 'Prompt 10 of 18 · Counts 1/7/30 active study days while skipping library_closures and highlights closed calendar dates in red.',
              promptText: `Task — Auto-Calculate Read-Only end_date by Subscription Tier, Extend by Scheduled Closures & Highlight Closed Dates in Red:
Read specs.md in the root directory first, then coordinate changes across /study-space-backend and /study-space-frontend while strictly following all stack constraints (NO Zod, NO @hookform/resolvers, NO ORMs, use tsx and mysql2/promise).
1. Backend (/study-space-backend — bookingController.ts & seatController.ts):
   - Reject starting on a closed date (409 Conflict).
   - Auto-calculate end_date & skip scheduled closures: daily = 1, weekly = 7, monthly = 30 active study days; skip dates in library_closures, extend end_date to the final active date, lock & insert only non-closed allocationDates.
   - Availability Check (GET /api/seats/availability): Support calculating availability across the same closure-extended active date list using start_date and pricing_plan_id (or duration_type).
2. Frontend (/study-space-frontend — src/app/(dashboard)/dashboard/page.tsx):
   - Highlight scheduled closure dates in red with strikethrough on the Start Date Calendar alongside a "Red = Library Closed" legend.
   - Lock End Date as an auto-calculated read-only field matching the backend closure-skipping rule, displaying a helper note when closures extend the window.
3. Specs, Docs & Verification: Update specs.md and Student Guide in /docs, run npm run build in both repos + npx tsx tests/smoke.ts, keep @plugin "tailwindcss-animate"; intact, and summarize changes.`,
              decisions: [
                'Shared calculateBookingSchedule() across availability preview and booking transactions.',
                'Displayed red strikethrough closed dates with "Red = Library Closed" legend and read-only End Date.',
              ],
              filesTouched: ['src/utils/bookingSchedule.ts', 'src/components/ui/date-picker.tsx', 'src/app/(dashboard)/dashboard/page.tsx'],
            },
            {
              id: 'prompt-11',
              version: 'v3.0',
              orderLabel: 'Phase 6',
              phase: '15-Minute Password Reset & Resend API',
              title: 'Phase 6: 15-Minute Password Reset Expiry & Production Email Delivery (Resend)',
              summary: 'Prompt 11 of 18 · Upgrades reset tokens to 15-min DB expiry with Resend REST fetch in production and console fallback in dev.',
              promptText: `Task — Upgrade Password Reset to 15-Minute Expiry & Production Email Delivery:
Read study-space-backend/backend-specs.md, study-space-backend/src/controllers/authController.ts, study-space-frontend/src/app/(auth)/forgot-password/page.tsx, study-space-frontend/src/app/(auth)/reset-password/page.tsx, and study-space-frontend/src/app/docs/page.tsx first.
Strict Rules: NO Zod, NO @hookform/resolvers, NO ORMs, and NO new npm packages (use Node's built-in fetch for Resend API calls). Keep @plugin "tailwindcss-animate"; intact.
1. Backend (/study-space-backend): In forgotPassword, delete prior pending tokens for user_id, set expires_at to 15 minutes (DATE_ADD(NOW(), INTERVAL 15 MINUTE)), build reset URL from FRONTEND_URL, send email via Resend REST API in production when RESEND_API_KEY is set, and log to console in development. Always return 200 OK.
2. Frontend (/study-space-frontend): Update /forgot-password, /reset-password, and /docs User Guide for 15-minute email reset links.
3. Verification & Summary: Run npm run build in both repos and npx tsx tests/smoke.ts; output a concise bulleted summary.`,
              decisions: [
                'Delivered reset links via native fetch to https://api.resend.com/emails without adding a mailer SDK.',
                'Enforced enumeration-safe generic 200 OK responses and single-use 15-minute tokens.',
              ],
              filesTouched: ['src/controllers/authController.ts', 'src/app/(auth)/forgot-password/page.tsx', 'src/app/(auth)/reset-password/page.tsx'],
            },
            {
              id: 'prompt-12',
              version: 'v3.0',
              orderLabel: 'Phase 7',
              phase: 'Cloud Production Readiness',
              title: 'Phase 7: Production Readiness (DB_SSL, CORS_ORIGIN & /api/health)',
              summary: 'Prompt 12 of 18 · Configures Managed MySQL TLS, comma-separated CORS_ORIGIN allowlist, and public /api/health.',
              promptText: `Task — Configure Production DB_SSL, CORS_ORIGIN, and /api/health in study-space-backend:
Read study-space-backend/backend-specs.md, study-space-backend/src/db.ts, and study-space-backend/src/index.ts first.
Strict Rules: NO Zod, NO ORMs, and NO new npm packages. Keep local development defaults working seamlessly.
1. Database SSL Support (src/db.ts): Enable ssl: { rejectUnauthorized: false } when process.env.DB_SSL === 'true', inherited by migration/seed scripts.
2. Production CORS & Health Endpoint (src/index.ts): Support comma-separated CORS_ORIGIN allowlist falling back to FRONTEND_URL || 'http://localhost:3000' in dev; ensure public GET /api/health returns 200 OK with UTC timestamp.
3. Documentation & Verification: Update backend-specs.md, run npm run build and npx tsx tests/smoke.ts, and output a summary.`,
              decisions: [
                'Shared databaseOptions TLS config across API pool, migrate, seed, and schema initializer.',
                'Added explicit CORS_ORIGIN origin matching with Vary: Origin.',
              ],
              filesTouched: ['src/db.ts', 'src/index.ts', 'backend-specs.md'],
            },
          ],
        },
      ],
    },
    {
      id: 'bug-ui-fixes',
      title: 'Bug Fixes & UI Fixes Prompts (Fixes 1–6)',
      summary:
        'Verbatim prompts covering Tailwind v4 animation fixes, ChangePasswordModal updates and portal fix, Duration/Shift UI separation, unified MMM d, yyyy date controls, and student self-collision rules.',
      blocks: [
        {
          type: 'prompts',
          items: [
            {
              id: 'prompt-13',
              version: 'fix',
              orderLabel: 'Fix 1',
              phase: 'Tailwind v4, Axios & Native RHF',
              title: 'Bug & UI Fix 1: Tailwind v4 Animation Build Error, Axios Client Upgrade & Native RHF Validation',
              summary: 'Prompt 13 of 18 · Fixes Tailwind v4 animation import, upgrades src/lib/api.ts to Axios, and standardizes native RHF rules.',
              promptText: `Please refactor the Next.js frontend in the /frontend directory to fix the Tailwind build error, upgrade the API client to Axios, and implement React Hook Form for validation. Do NOT install zod or @hookform/resolvers.
1. Fix Tailwind Animations: In src/app/globals.css, replace @import "tw-animate-css"; with @plugin "tailwindcss-animate"; and install tailwindcss-animate.
2. Upgrade API Client to Axios: Install axios, rewrite src/lib/api.ts with baseURL 'http://localhost:5000/api' and Bearer token request interceptor, and refactor all components from fetch to Axios.
3. React Hook Form (RHF) Integration: Install react-hook-form, refactor /login, /register, and /dashboard booking form using Shadcn <Form> components and native RHF validation rules without any schema resolver. Verify frontend builds cleanly.`,
              decisions: [
                'Replaced tw-animate-css import with @plugin "tailwindcss-animate"; in globals.css.',
                'Standardized all requests on the Axios ApiClient singleton and native RHF rules.',
              ],
              filesTouched: ['src/app/globals.css', 'src/lib/api.ts', 'src/app/(auth)/login/page.tsx', 'src/app/(auth)/register/page.tsx'],
            },
            {
              id: 'prompt-14',
              version: 'fix',
              orderLabel: 'Fix 2',
              phase: 'Current Password & User Guides',
              title: 'Bug & UI Fix 2: Add "Current Password" Field to ChangePasswordModal.tsx & End-User Guides to /docs',
              summary: 'Prompt 14 of 18 · Adds Current Password verification in ChangePasswordModal and introduces default User Guides in /docs.',
              promptText: `Task — Fix ChangePasswordModal.tsx (Add Current Password Field) & Add Role-Based End-User Guides to /docs:
Read backend/src/controllers/authController.ts, frontend/src/components/ChangePasswordModal.tsx, frontend/src/app/(dashboard)/dashboard/page.tsx, frontend/src/app/(dashboard)/admin/page.tsx, and frontend/src/app/docs/page.tsx first.
Strict Rules: NO Zod, NO @hookform/resolvers, NO new packages; native RHF rules; keep @plugin "tailwindcss-animate"; intact.
1. Fix ChangePasswordModal.tsx: Add required Current Password (currentPassword) as the first field above newPassword and confirmNewPassword, validate newPassword >= 8 chars and !== currentPassword, send { currentPassword, newPassword } to /auth/change-password, and show toast feedback for 401/400/422.
2. Add End-User Documentation (User Guides) to /docs: Preserve all Developer Docs intact and add default User Guides covering General & Account Access, Student Guide, Library Manager Guide, and Administrator Guide.
3. Verify build and summarize modified files.`,
              decisions: [
                'Matched ChangePasswordModal payload to POST /api/auth/change-password.',
                'Set User Guides as the default mode on /docs.',
              ],
              filesTouched: ['src/components/ChangePasswordModal.tsx', 'src/app/docs/page.tsx'],
            },
            {
              id: 'prompt-15',
              version: 'fix',
              orderLabel: 'Fix 3',
              phase: 'Modal Viewport Clipping',
              title: 'Bug & UI Fix 3: Fix ChangePasswordModal.tsx Viewport Clipping Above Sticky Navbar',
              summary: 'Prompt 15 of 18 · Portals ChangePasswordModal out of Navbar’s backdrop-filtered stacking context into document.body.',
              promptText: `Task — Fix ChangePasswordModal.tsx Viewport Clipping So "Current Password" Is Visible:
Inspect frontend/src/components/ChangePasswordModal.tsx and frontend/src/components/Navbar.tsx. Currently, the modal is clipped at the top of the screen, hiding the modal title and the Current Password input field above the viewport.
1. Fix Modal Positioning & Stacking Context: Ensure ChangePasswordModal is not trapped inside Navbar's sticky/backdrop-filter stacking context (portal via React createPortal(..., document.body) or Shadcn <Dialog>), use backdrop fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto and card w-full max-w-md max-h-[90vh] overflow-y-auto.
2. Verify: Run npm run build in /frontend and confirm zero TypeScript or CSS issues.`,
              decisions: [
                'Rendered ChangePasswordModal via React createPortal(..., document.body) above sticky header.',
              ],
              filesTouched: ['src/components/ChangePasswordModal.tsx'],
            },
            {
              id: 'prompt-16',
              version: 'fix',
              orderLabel: 'Fix 4',
              phase: 'Duration & Time Shift Controls',
              title: 'Bug & UI Fix 4: Separate Duration & Daily Time Shift Selectors With Dynamic API Pricing/Hours',
              summary: 'Prompt 16 of 18 · Splits booking selection into Duration tier + Daily Time Shift cards populated dynamically from GET /api/pricing-plans.',
              promptText: `Task — Refactor Student Booking Plan & Shift Selection (frontend/src/app/(dashboard)/dashboard/page.tsx):
Read frontend/frontend-specs.md and frontend/src/app/(dashboard)/dashboard/page.tsx first. Work only inside /frontend (do not modify /backend or any database files). Strict Rules: NO Zod, NO @hookform/resolvers, NO new packages; keep @plugin "tailwindcss-animate"; intact.
1. Split Plan & Shift Selection Into Two Non-Redundant Controls:
   - Step 1 — Duration Tier (daily | weekly | monthly): Clean segmented selector showing starting/full-day INR price.
   - Step 2 — Daily Time Shift (first_half | second_half | full): 3 shift cards dynamically populated with actual start_time - end_time and INR price from GET /api/pricing-plans (removing hardcoded 8am-2pm / 8am-8pm strings).
2. Enforce Daily Constraint & Automatic pricing_plan_id Resolution: Selecting Daily auto-selects Full Day and disables both half shifts; resolve pricing_plan_id dynamically and recalculate end_date, wallet discount preview, and cubicle availability immediately.
3. Update Docs, verify npm run build, and output a clear bulleted summary.`,
              decisions: [
                'Replaced hardcoded shift timings in booking controls with dynamic pricing_plans data.',
                'Auto-locked Daily duration to Full Day and disabled half-day cards.',
              ],
              filesTouched: ['src/app/(dashboard)/dashboard/page.tsx', 'frontend-specs.md'],
            },
            {
              id: 'prompt-17',
              version: 'fix',
              orderLabel: 'Fix 5',
              phase: 'Unified Date Controls & Format',
              title: 'Bug & UI Fix 5: Unify Start Date & End Date UI Shape and Use Short Month Format (MMM d, yyyy)',
              summary: 'Prompt 17 of 18 · Unifies DatePicker and ReadOnlyDate styling (rounded-lg, h-10) and formats dates as MMM d, yyyy.',
              promptText: `Task — Unify Start Date & End Date UI Shape and Use Short Month Format (study-space-frontend):
Inspect study-space-frontend/src/app/(dashboard)/dashboard/page.tsx and study-space-frontend/src/components/ui/date-picker.tsx.
Currently, Start Date uses a pill/oval trigger (rounded-full) displaying November 21st, 2026, while read-only End Date uses a rectangular container (rounded-md) displaying November 27th, 2026.
1. Short Month Date Format (MMM d, yyyy): Format both Start Date and End Date using short month names without ordinal suffixes (e.g., Nov 21, 2026 and Nov 27, 2026 via date-fns).
2. Matching Container Shape & Styling: Give both Start Date trigger and read-only End Date field identical styling (rounded-lg, h-10, px-3, border border-input, text-sm, leading Calendar icon).
3. Verify npm run build in /study-space-frontend, keep @plugin "tailwindcss-animate"; intact, and summarize updated files.`,
              decisions: [
                'Shared dateFieldClassName and DateFieldValue across DatePicker and ReadOnlyDate.',
              ],
              filesTouched: ['src/components/ui/date-picker.tsx', 'src/app/(dashboard)/dashboard/page.tsx'],
            },
            {
              id: 'prompt-18',
              version: 'fix',
              orderLabel: 'Fix 6',
              phase: 'Student Self-Collision & Amber Warning',
              title: 'Bug & UI Fix 6: Student Shift Collision Rules & Uncapped Daily Full-Day Overlap Warning',
              summary: 'Prompt 18 of 19 · Enforces per-date student collision matrix in API + Booking Summary with uncapped Daily Full-Day amber extra-cost warning.',
              promptText: `Task — Implement Student Shift Collision Rules & Daily Full-Day Overlap Warning (study-space-backend & study-space-frontend):
Read project spec files first and strictly follow all constraints (NO Zod, NO @hookform/resolvers, NO ORMs, use tsx and mysql2/promise).
1. Backend (/study-space-backend — src/controllers/bookingController.ts & tests/smoke.ts): Inside POST /api/bookings transaction, lock existing active seat_allocations for req.user.id across allocationDates with FOR UPDATE:
   - Block (409) if date already has full or both halves.
   - Block (409) duplicate half-shift; allow opposite complementary half-shift.
   - Block (409) Weekly/Monthly Full Day overlapping any existing allocation.
   - Allow Daily Full Day overlapping a single existing half-shift with no day-count cap.
   - Add smoke tests verifying all 4 cases (including 3+ Daily Full-Day overlaps on different dates).
2. Frontend (/study-space-frontend — src/app/(dashboard)/dashboard/page.tsx): Mirror validation in Booking Summary: Red blocking banner + disabled submit for hard blocks; Amber extra-cost warning banner + enabled submit for Daily Full-Day over a single paid half-shift naming existing cubicle, shift, and MMM d, yyyy dates; complementary halves and non-overlapping dates proceed with no warning.
3. Specs, Docs & Verification: Update specs and /docs Student Guide, run npm run build in both repos + npx tsx tests/smoke.ts, keep @plugin "tailwindcss-animate"; intact, and output a concise bulleted summary.`,
              decisions: [
                'Locked student row and allocations FOR UPDATE to serialize multi-cubicle concurrent requests.',
                'Added uncapped Daily Full-Day single-half amber extra-cost warning in Booking Summary.',
              ],
              filesTouched: ['src/app/(dashboard)/dashboard/page.tsx', 'frontend-specs.md'],
            },
            {
              id: 'prompt-19',
              version: 'v3.0',
              orderLabel: 'Phase 8',
              phase: 'Scaling, Pagination & Dynamic Cubicle Capacity',
              title: 'Phase 8: Composite Indexes, Server-Side Pagination, Async Search & Dynamic Cubicle Capacity',
              summary: 'Prompt 19 of 19 · Adds composite MySQL indexes, paginated users/bookings APIs, numeric seat sorting, Admin capacity control (1–500), and large-grid filtering.',
              promptText: `Task — Implement Application Scaling Upgrades, Admin Dynamic Cubicle Capacity Control & Architecture Documentation (study-space-backend & study-space-frontend):
1. Backend (/study-space-backend):
   - Add idempotent composite indexes in migrate.ts (idx_allocations_date_seat_shift, idx_subscriptions_user_dates, idx_users_role_deleted_created).
   - Add server-side pagination, search, and status filtering on GET /api/users and GET /api/bookings while preserving backwards-compatible array payloads when page is omitted.
   - Sort cubicles numerically on GET /api/seats and GET /api/seats/availability, and add Admin-only POST /api/seats/capacity (1–500) with ACID scale-up/scale-down protection for booked cubicles.
2. Frontend (/study-space-frontend):
   - Add paginated Students Directory (300ms debounced search, status filter, Previous/Next) and async debounced student search in Notices Publisher.
   - Add Admin-only Manage Cubicle Capacity card and dynamic 50-cubicle range filter pills + Available Only filter when cubicles exceed 30.`,
              decisions: [
                'Verified composite indexes via information_schema.STATISTICS for safe repeatable migrations.',
                'Preserved unpaginated response format when page is omitted and honored limit for async lookups.',
                'Protected historical/active bookings and maintenance history during capacity scale-down.',
              ],
              filesTouched: [
                'src/scripts/migrate.ts',
                'src/controllers/usersController.ts',
                'src/controllers/bookingController.ts',
                'src/controllers/seatController.ts',
                'src/routes/seats.ts',
                'src/app/(dashboard)/admin/page.tsx',
                'src/app/(dashboard)/dashboard/page.tsx',
              ],
            },
            {
              id: 'prompt-20',
              version: 'fix',
              orderLabel: 'Fix 7',
              phase: 'UI Density, DataTable, Logout Hooks & Post-Booking Reset',
              title: 'Bug & UI Fix 7: Reusable DataTable Framework, High-Density Cubicles, Logout Hook Fix & Post-Booking Reset',
              summary: 'Prompt 20 of 20 · Fixes logout hook-order error, adds unified DataTable with sorting/pagination/sticky-scroll, compacts cubicle views, and prevents post-booking self-conflict flash.',
              promptText: `Task — Frontend UI Density Overhaul, Reusable DataTable Framework, Logout Hook Fix & Post-Booking Seat Reset (study-space-frontend):
1. Fix Logout Hook-Order Crash: Declare all React hooks unconditionally above early auth/loading returns in admin/page.tsx and dashboard/page.tsx.
2. Build Unified DataTable (src/components/ui/data-table.tsx): Strongly-typed sortable/paginated table over Shadcn Table primitives with asc -> desc -> none sorting, 10/25/50/100 rows-per-page selector, client and manual server-side pagination, and sticky-header bounded scroll container.
3. Apply DataTable & Compact Layouts: Standardize all Admin/Manager tables, Student Subscription History, and Wallet Ledger on DataTable; add bounded scroll to notices and cubicles; add Compact Grid / Table View toggle in Admin cubicles; compact Student cubicle tiles.
4. Fix Post-Booking Self-Conflict Banner: Reset selectedSeatId to null on POST /api/bookings success and suppress false self-conflict alerts until the student selects new options.`,
              decisions: [
                'Added containerClassName to Shadcn Table so sticky headers operate inside a single unified X/Y scroll viewport.',
                'Moved all useMemo/useState/useEffect hooks unconditionally above early returns to prevent logout hook-order errors.',
                'Suppressed post-checkout self-conflict banner immediately after booking until subsequent user selection.',
              ],
              filesTouched: [
                'src/components/ui/table.tsx',
                'src/components/ui/data-table.tsx',
                'src/app/(dashboard)/admin/page.tsx',
                'src/app/(dashboard)/dashboard/page.tsx',
                'frontend-specs.md',
              ],
            },
            {
              id: 'prompt-21',
              version: 'fix',
              orderLabel: 'Fix 8',
              phase: 'DataTable Page-Jump Controls & Cubicle Operations Redesign',
              title: 'Bug & UI Fix 8: DataTable First/Last/Page-Jump Controls & Cubicle Availability/Shift Filters',
              summary: 'Prompt 21 of 21 · Adds First/Last and numeric page-jump navigation plus opaque sticky headers to DataTable, and redesigns Cubicle Operations with Availability Status, Open Shift filters, and 1/2/3-column non-truncated cards.',
              promptText: `Task — Upgrade <DataTable /> With First/Last/Direct Page-Jump Controls & Redesign Cubicle Operations Filters/UI (study-space-frontend):
1. Upgrade DataTable Pagination & Sticky Header (src/components/ui/data-table.tsx): Add First/Previous/Next/Last icon buttons, a synced direct "Go to page" numeric jump input clamped to [1, totalPages] on Enter or blur, and an opaque bg-card sticky TableHeader.
2. Redesign Cubicle Operations Filters & Cards (src/app/(dashboard)/admin/page.tsx): Fetch shift=all per date so live filter counts remain complete; organize controls into a 2-row toolbar (Date, Search, Sort, Grid/Table toggle on Row 1; Block Range, Availability Status pills [All, Available, Unbooked, Booked, Offline], and Open Shift pills [Any Shift, 1st Half Free, 2nd Half Free, Full Day Free] on Row 2); render 1/2/3-column non-truncated cubicle cards with Unbooked/Half Open/Full/Offline badges, Set Online/Set Offline toggles, and full-width occupant rows.`,
              decisions: [
                'Synced pageJumpInput via useEffect whenever page or totalPages changes and clamped parsed integers in commitPageJump on Enter or blur.',
                'Applied opaque bg-card and [&_th]:bg-card with bottom border shadow to TableHeader so scrolling rows never bleed through sticky column headers.',
                'Kept all cubicle filter counts synchronized across Grid View and Table View by computing blockScopedSeats once and driving both views from visibleSeats.',
              ],
              filesTouched: [
                'src/components/ui/data-table.tsx',
                'src/app/(dashboard)/admin/page.tsx',
                'frontend-specs.md',
                'src/app/docs/page.tsx',
                'src/app/docs/data/lld.ts',
                'src/app/docs/data/promptsHistory.ts',
              ],
            },
            {
              id: 'prompt-22',
              version: 'v3.0',
              orderLabel: 'Phase 9',
              phase: 'Route Restructuring, Mobile UX & Production Hardening',
              title: 'Phase 9: Nested Operations/Student Portals, Rate Limiting, InnoDB Indexes & Shift Standardization',
              summary: 'Prompt 22 of 22 · Splits /admin (8 routes) and /dashboard (3 routes + pinned notices + Report Issue), adds mobile drawer + DataTable mobile cards, dynamic shift hours on / and Footer, and backend rate limiters + composite indexes.',
              promptText: `Task — Portal Route Restructuring, Mobile Responsiveness, Global Shift Timing Standardization & Production Hardening (study-space-backend & study-space-frontend):
1. Backend (study-space-backend): Standardize baseline shift hours across schema.sql and seed.ts (INSERT IGNORE only) + idempotent migrate.ts second_half end_time normalization; add zero-dependency sliding-window rateLimiter.ts on /api/auth/login (10/15m IP) and /api/auth/forgot-password (3/15m IP & email) returning 429 + Retry-After; create composite indexes idx_alloc_seat_date_shift, idx_alloc_sub_date, idx_sub_user_dates; add smoke test assertions.
2. Frontend Nested Portals (study-space-frontend): Replace monolithic /admin and /dashboard pages with shared layouts, 8 dedicated /admin/* routes with sidebar count badges, and 3 dedicated /dashboard/* routes with pinned dismissible Notices banner + quick Report Issue modal.
3. Mobile & Dynamic Shift Polish: Fetch live /api/pricing-plans on / and Footer.tsx; add mobile hamburger drawer in Navbar.tsx; support renderMobileCard stacked cards on DataTable; adapt C1–C20 grid (grid-cols-2 sm:grid-cols-4 md:grid-cols-5); audit all docs & diagrams for unified 08:00 AM–08:00 PM / 08:00 AM–02:00 PM / 02:00 PM–08:00 PM timings.`,
              decisions: [
                'Added renderMobileCard to DataTable so all desktop tables collapse into paginated, sortable mobile cards below md without duplicating pagination logic.',
                'Protected public login and password recovery routes with a dependency-free sliding-window limiter using .unref() cleanup intervals.',
                'Normalized legacy second_half end timings via migrate.ts and switched seed.ts to INSERT IGNORE so Admin pricing updates persist across redeploys.',
              ],
              filesTouched: [
                'schema.sql',
                'src/scripts/seed.ts',
                'src/scripts/migrate.ts',
                'src/middleware/rateLimiter.ts',
                'tests/smoke.ts',
                'src/lib/shiftHours.ts',
                'src/components/Navbar.tsx',
                'src/components/Footer.tsx',
                'src/components/ui/data-table.tsx',
                'src/app/(dashboard)/admin/*',
                'src/app/(dashboard)/dashboard/*',
              ],
            },
            {
              id: 'prompt-23',
              version: 'fix',
              orderLabel: 'Fix 9',
              phase: 'Student Floor Map Redesign & Two-Column Booking Layout',
              title: 'Bug & UI Fix 9: Tactile Cubicle Cards, Client-Side Filter/Sort/Search Toolbar & Two-Column Layout',
              summary: 'Prompt 23 of 23 · Upgrades /dashboard/book to a 12-column desktop rail keeping Booking Summary above the fold, preserves natural mobile reading order, and replaces mini-tiles with spacious cards + instant useMemo filtering.',
              promptText: `Task — Redesign Student "Book a Cubicle" Floor Map & Scalable Two-Column Layout (study-space-frontend):
1. Two-Column Desktop Layout + Natural Mobile Reading Order (src/app/(dashboard)/dashboard/book/page.tsx): Keep Plan & Timing + Booking Summary in the left rail (lg:col-span-5) and give Cubicle Floor Map the full right column (lg:col-span-7 lg:row-span-2), while stacking Plan -> Cubicle Map -> Summary on mobile (< lg) without duplicating form state.
2. Larger Cubicle Cards, Filter/Sort/Search Toolbar & Tall Scrollable Floor Map: Replace 10-column mini-tiles with grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 tactile cards (min-h-[88px], Armchair/Check icon, status badge, selected ring); add client-side useMemo status pills (All, Available, Booked, Offline with counts), natural numeric Sort (Asc, Available First, Desc), quick cubicle ID search + Reset Filters empty state, and bounded max-h-[440px] lg:max-h-[520px] floor map viewport.`,
              decisions: [
                'Placed the 3 cards as direct children of a lg:grid-cols-12 lg:grid-rows-[auto_1fr] grid so desktop anchors Booking Summary under Plan & Timing while mobile naturally orders Plan -> Floor Map -> Summary.',
                'Kept filtering, sorting, and searching purely client-side inside useMemo so status/sort/search switches cause zero redundant API calls.',
              ],
              filesTouched: [
                'src/app/(dashboard)/dashboard/book/page.tsx',
                'frontend-specs.md',
                'src/app/docs/page.tsx',
                'src/app/docs/data/lld.ts',
                'src/app/docs/data/testing.ts',
                'src/app/docs/data/promptsHistory.ts',
              ],
            },
            {
              id: 'prompt-24',
              version: 'fix',
              orderLabel: 'Fix 10',
              phase: 'Horizontal Booking Step 1 & 8/4 Split Row 2',
              title: 'Bug & UI Fix 10: Horizontal Plan/Timing Header (col-span-12) & 8/4 Floor Map + Sticky Summary Split',
              summary: 'Prompt 24 of 24 · Restructures /dashboard/book to a col-span-12 horizontal Step 1 above an 8/4 Row 2 with sticky Booking Summary receipt inside the max-w-7xl dashboard shell.',
              promptText: `Task — Update Student "Book a Cubicle" to Horizontal Step 1 (col-span-12) + 8 / 4 Split Row 2 (study-space-frontend):
1. Ensure Generous Desktop Content Width (dashboard/layout.tsx): Ensure max-w-7xl outer shell with min-w-0 flex-1 beside the left navigation rail.
2. Implement col-span-12 + lg:col-span-8 / lg:col-span-4 Grid (dashboard/book/page.tsx):
   - Row 1 (lg:col-span-12): Horizontal 1. Choose Plan & Timing across 3 columns (Duration, Daily Time Shift, Side-by-side Reservation Dates) + horizontal footer bar (Use Wallet Credit on left, selected tier + Total Subscription Fee on right).
   - Row 2, Left (lg:col-span-8): 2. Select an Available Cubicle with spacious tactile cards, client-side useMemo filters/sort/search, and bounded scroll viewport (max-h-[440px] lg:max-h-[500px]).
   - Row 2, Right (lg:col-span-4 lg:sticky lg:top-20): Sticky Booking Summary receipt (Selected Cubicle, Duration, Time Shift, Dates, Base Fee, Wallet Deduction, Payable Total, and Confirm & Reserve Seat CTA).`,
              decisions: [
                'Placed Step 1 as lg:col-span-12 and Row 2 as lg:col-span-8 + lg:col-span-4 so desktop renders horizontal plan selection above a wide floor map + sticky receipt while mobile stacks naturally.',
              ],
              filesTouched: [
                'src/app/(dashboard)/dashboard/layout.tsx',
                'src/app/(dashboard)/dashboard/book/page.tsx',
                'frontend-specs.md',
                'src/app/docs/data/lld.ts',
                'src/app/docs/data/promptsHistory.ts',
              ],
            },
          ],
        },
      ],
    },
  ],
};
