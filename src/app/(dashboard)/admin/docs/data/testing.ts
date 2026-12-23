import type { EngineeringDoc } from './types';

export const testingDoc: EngineeringDoc = {
  id: 'testing',
  title: 'Testing & QA Verification Guide',
  shortTitle: 'Testing & QA',
  subtitle:
    'Multi-layer verification strategy, environment parity, automated smoke coverage, functional/RBAC/concurrency test matrices, scalability checks, and the production release gate checklist.',
  version: 'v3.0 (Production)',
  lastUpdated: 'Nov 2026',
  audience: 'Engineering, QA & Release Owners',
  metadata: [
    { label: 'Smoke Suite', value: '`npx tsx tests/smoke.ts`' },
    { label: 'Build Gate', value: '`npm run build` (Both Repos)' },
    { label: 'Test Matrix Scope', value: 'AUTH · BOOK · COLL · FIN · OPS · SCALE' },
    { label: 'Release Target', value: 'Vercel + Render (Singapore)' },
  ],
  sections: [
    {
      id: 'testing-strategy',
      title: '1. Multi-Layer Testing Strategy & Environments',
      summary:
        'Environment configuration parity and the 4 verification layers executed prior to release.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'table',
          table: {
            caption: 'Environment Verification Matrix (Local Development vs. Production Release)',
            headers: ['Environment', 'Endpoints & Hosting', 'Database & TLS', 'Seeding & Fixture Scope'],
            rows: [
              {
                cells: [
                  'Local Development',
                  'Frontend `http://localhost:3000` · Backend `http://localhost:5000/api`',
                  'Local MySQL 8 (`DB_SSL=false`)',
                  '`db:init` + `db:migrate` + `db:seed` + dev-only `db:seed-demo` (`@demo.library.com` namespace)',
                ],
              },
              {
                cells: [
                  'Production Release',
                  'Vercel Edge (`study-space-frontend`) · Render Singapore (`study-space-backend`)',
                  'Managed MySQL 8 (`DB_SSL=true`, `rejectUnauthorized: false`)',
                  '`db:init` + `db:migrate` + `db:seed` only (demo seed is never executed in production)',
                ],
              },
            ],
          },
        },
        {
          type: 'table',
          table: {
            caption: '4-Layer Verification Architecture',
            headers: ['Layer', 'Command / Mechanism', 'Coverage Scope'],
            rows: [
              {
                cells: [
                  '1. Automated Integration Smoke Suite',
                  { text: '`npx tsx tests/smoke.ts`', mono: true },
                  'Live HTTP + MySQL integration checks across auth recovery, RBAC, closures, booking collisions, wallet deductions, reassignment, maintenance, and notices with automatic row cleanup.',
                ],
              },
              {
                cells: [
                  '2. Static TypeScript & Next.js Build',
                  { text: '`npm run build`', mono: true },
                  'Strict TypeScript compilation (`tsc` in backend, `next build --webpack` in frontend) verifying route safety, `<Suspense>` wrappers, and Tailwind v4 compilation.',
                ],
              },
              {
                cells: [
                  '3. Role-Based E2E Acceptance',
                  'Manual UI Walkthrough',
                  'Role-gated journeys across `Student` (`/dashboard`), `Library Manager` (`/admin`), and `Administrator` (`/admin`), including Light/Dark theme parity.',
                ],
              },
              {
                cells: [
                  '4. Transactional & Security Checks',
                  'Concurrency + Header Audit',
                  'Concurrent `SELECT ... FOR UPDATE` race serialization, live JWT revocation (`403`), self-action guards (`400`), and anti-enumeration `200` reset responses.',
                ],
              },
            ],
          },
        },
      ],
    },
    {
      id: 'auth-rbac-tests',
      title: '2. Authentication, RBAC & Live Revocation Matrix (AUTH-01–AUTH-08)',
      summary:
        'Verification cases for registration, role-based redirects, live database revocation, password changes, and 15-minute reset links.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'table',
          table: {
            headers: ['ID', 'Scenario', 'Expected Behavior & Assertions', 'Verification'],
            rows: [
              {
                cells: [
                  { text: 'AUTH-01', mono: true },
                  'Student signup & login status rules',
                  '`POST /api/auth/register` creates `student` with `status = inactive` and returns JWT; login succeeds for `inactive`, rejects `blacklisted` (`403`) and soft-deleted (`401`).',
                  { text: 'Automated', badge: { label: 'Smoke + E2E', tone: 'shipped' } },
                ],
              },
              {
                cells: [
                  { text: 'AUTH-02', mono: true },
                  'Role-based route boundaries',
                  '`/dashboard` redirects `manager` and `admin` to `/admin`; `/admin` redirects `student` to `/dashboard` and unauthenticated users to `/login`.',
                  { text: 'Manual E2E', badge: { label: 'E2E', tone: 'info' } },
                ],
              },
              {
                cells: [
                  { text: 'AUTH-03', mono: true },
                  'Live JWT revocation mid-session',
                  '`authenticate` queries live `status` and `deleted_at`; blacklisting or soft-deleting immediately returns `403` on the next request and `ApiClient` clears credentials to `/login`.',
                  { text: 'Automated', badge: { label: 'Smoke + E2E', tone: 'shipped' } },
                ],
              },
              {
                cells: [
                  { text: 'AUTH-04', mono: true },
                  'Staff self-action guards',
                  'Attempting `PATCH /api/users/:id/status` or `DELETE /api/users/:id` on own user ID returns `400 Bad Request`; `/admin` hides action controls on the caller\'s own row.',
                  { text: 'Automated', badge: { label: 'Smoke + E2E', tone: 'shipped' } },
                ],
              },
              {
                cells: [
                  { text: 'AUTH-05', mono: true },
                  'Global Change Password modal',
                  'Portaled above sticky `Navbar`; `POST /api/auth/change-password` returns `401` on wrong `currentPassword`, rejects `newPassword === currentPassword` (`422`), and updates hash (`200`).',
                  { text: 'Manual E2E', badge: { label: 'E2E', tone: 'info' } },
                ],
              },
              {
                cells: [
                  { text: 'AUTH-06', mono: true },
                  '15-minute single-use password reset & rate limits',
                  '`forgot-password` returns identical generic `200` (`900s` token TTL, single-use concurrent redemption) and enforces `429` + `Retry-After` after `3` requests / `15` min per IP & email; `/auth/login` enforces `429` after `10` requests / `15` min per IP.',
                  { text: 'Automated', badge: { label: 'Smoke', tone: 'shipped' } },
                ],
              },
              {
                cells: [
                  { text: 'AUTH-07', mono: true },
                  'Manager RBAC boundaries',
                  'Managers can blacklist students (`200`), but receive `403` on un-blacklisting, staff moderation, soft-delete, manager creation, cubicle capacity scaling, and pricing edits.',
                  { text: 'Automated', badge: { label: 'Smoke + E2E', tone: 'shipped' } },
                ],
              },
              {
                cells: [
                  { text: 'AUTH-08', mono: true },
                  'Admin-only privilege controls',
                  'Admin creates managers (`POST /api/auth/register-manager`), un-blacklists accounts, soft-deletes users (`deleted_at`), scales capacity, and updates pricing/shift hours.',
                  { text: 'Automated', badge: { label: 'Smoke + E2E', tone: 'shipped' } },
                ],
              },
            ],
          },
        },
      ],
    },
    {
      id: 'booking-concurrency-tests',
      title: '3. Booking Engine, Closure-Skipping & Concurrency (BOOK-01–BOOK-07)',
      summary:
        'Schedule math, closure skipping, shift compatibility, and concurrent MySQL row-locking verification.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'table',
          table: {
            headers: ['ID', 'Scenario', 'Expected Behavior & Assertions', 'Verification'],
            rows: [
              {
                cells: [
                  { text: 'BOOK-01', mono: true },
                  'Tier read-only `end_date` calculation',
                  '`Daily = 1`, `Weekly = 7`, `Monthly = 30` active study days; `POST /api/bookings` ignores any legacy client `end_date` and stores server-calculated dates.',
                  { text: 'Automated', badge: { label: 'Smoke', tone: 'shipped' } },
                ],
              },
              {
                cells: [
                  { text: 'BOOK-02', mono: true },
                  'Closed `start_date` rejection',
                  'Calendar renders closed dates in red with strikethrough and disables selection; direct API requests on a closed `start_date` return `409 Conflict`.',
                  { text: 'Automated', badge: { label: 'Smoke + E2E', tone: 'shipped' } },
                ],
              },
              {
                cells: [
                  { text: 'BOOK-03', mono: true },
                  'Mid-pass closure skipping',
                  'Closures inside a Weekly or Monthly window extend `end_date` forward (e.g., 2 closed days in a Weekly pass span 9 calendar days) and write `seat_allocations` only on open dates.',
                  { text: 'Automated', badge: { label: 'Smoke', tone: 'shipped' } },
                ],
              },
              {
                cells: [
                  { text: 'BOOK-04', mono: true },
                  'Cubicle dual-occupancy half sharing',
                  '`first_half` and `second_half` coexist on the same cubicle and date; `full` conflicts with `full`, `first_half`, and `second_half` (`409`).',
                  { text: 'Automated', badge: { label: 'Smoke', tone: 'shipped' } },
                ],
              },
              {
                cells: [
                  { text: 'BOOK-05', mono: true },
                  'Non-operational cubicle protection',
                  'Cubicles with `is_operational = FALSE` are excluded from `GET /api/seats/availability` and rejected with `409` on booking or reassignment.',
                  { text: 'Automated', badge: { label: 'Smoke + E2E', tone: 'shipped' } },
                ],
              },
              {
                cells: [
                  { text: 'BOOK-06', mono: true },
                  '`SELECT ... FOR UPDATE` race prevention',
                  'Simultaneous requests for the same cubicle and overlapping dates serialize on row locks: exactly one returns `201 Created` and the rival returns `409 Conflict`.',
                  { text: 'Automated', badge: { label: 'Smoke', tone: 'shipped' } },
                ],
              },
              {
                cells: [
                  { text: 'BOOK-07', mono: true },
                  'Current / Upcoming / History partitioning',
                  'Dashboard splits passes cleanly: Current Active (`start_date <= today <= end_date`), Upcoming (`start_date > today` sorted ASC), and History (`end_date < today`).',
                  { text: 'Manual E2E', badge: { label: 'E2E', tone: 'info' } },
                ],
              },
            ],
          },
        },
      ],
    },
    {
      id: 'self-collision-tests',
      title: '4. Student Self-Collision & Anti-Overpayment (COLL-01–COLL-06)',
      summary:
        'Per-date student shift collision rules across all cubicles preventing accidental multi-pass double payments.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'table',
          table: {
            headers: ['ID', 'Scenario', 'Expected Behavior & Assertions', 'Verification'],
            rows: [
              {
                highlight: 'success',
                cells: [
                  { text: 'COLL-01', mono: true },
                  'Complementary half coexistence',
                  'A student holding `first_half` can book `second_half` on overlapping dates without warning or conflict (`201 Created`).',
                  { text: 'Automated', badge: { label: 'Smoke', tone: 'shipped' } },
                ],
              },
              {
                highlight: 'danger',
                cells: [
                  { text: 'COLL-02', mono: true },
                  'Duplicate half-shift block',
                  'Booking the same half-shift on overlapping dates (even on a different cubicle) shows a Red conflict banner and returns `409 Conflict`.',
                  { text: 'Automated', badge: { label: 'Smoke + E2E', tone: 'shipped' } },
                ],
              },
              {
                highlight: 'danger',
                cells: [
                  { text: 'COLL-03', mono: true },
                  'Weekly / Monthly Full Day overlap block',
                  'Weekly or Monthly Full Day overlapping any active/upcoming pass is blocked with Red UI notice (`Confirm & Reserve Seat` disabled) and `409 Conflict`.',
                  { text: 'Automated', badge: { label: 'Smoke + E2E', tone: 'shipped' } },
                ],
              },
              {
                highlight: 'danger',
                cells: [
                  { text: 'COLL-04', mono: true },
                  'Full-day coverage block',
                  'If a student already holds `full` or both `first_half` + `second_half` on a date, any incoming pass for that date returns `409 Conflict`.',
                  { text: 'Automated', badge: { label: 'Smoke', tone: 'shipped' } },
                ],
              },
              {
                highlight: 'warning',
                cells: [
                  { text: 'COLL-05', mono: true },
                  'Uncapped Daily Full-Day single-half warning',
                  '`Daily — Full Day` over a single paid half is allowed across any number of dates (verified across 3+ dates in smoke tests); UI displays Amber extra-cost warning with submit enabled.',
                  { text: 'Automated', badge: { label: 'Smoke + E2E', tone: 'shipped' } },
                ],
              },
              {
                cells: [
                  { text: 'COLL-06', mono: true },
                  'Concurrent multi-cubicle serialization',
                  '`SELECT credit_balance FROM users WHERE id = ? FOR UPDATE` serializes simultaneous requests from the same student across different cubicles (`201` + `409`).',
                  { text: 'Automated', badge: { label: 'Smoke', tone: 'shipped' } },
                ],
              },
            ],
          },
        },
      ],
    },
    {
      id: 'closures-wallet-tests',
      title: '5. Closures, Wallet Credits & Payouts (FIN-01–FIN-05)',
      summary:
        'ACID financial flows for emergency closures, checkout credit deductions, and Cash/UPI payout settlement or reversal.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'table',
          table: {
            headers: ['ID', 'Scenario', 'Expected Behavior & Assertions', 'Verification'],
            rows: [
              {
                cells: [
                  { text: 'FIN-01', mono: true },
                  'Emergency closure auto-credits',
                  '`POST /api/closures` removes overlapping `seat_allocations` and credits each student `R_daily` (Full Day, `₹180`) or `R_daily / 2` (Half Day, `₹90`) with a `closure_credit` ledger row.',
                  { text: 'Automated', badge: { label: 'Smoke', tone: 'shipped' } },
                ],
              },
              {
                cells: [
                  { text: 'FIN-02', mono: true },
                  'Checkout wallet credit deduction',
                  '`use_wallet_credit: true` deducts `min(plan.price, credit_balance)`, logs `booking_deduction`, and persists reduced `subscriptions.amount_paid`.',
                  { text: 'Automated', badge: { label: 'Smoke + E2E', tone: 'shipped' } },
                ],
              },
              {
                cells: [
                  { text: 'FIN-03', mono: true },
                  'Cash / UPI payout request',
                  '`POST /api/wallet/redeem` deducts positive `credit_balance` and inserts `refund_payout` row with `status = pending_payout`.',
                  { text: 'Manual E2E', badge: { label: 'E2E', tone: 'info' } },
                ],
              },
              {
                cells: [
                  { text: 'FIN-04', mono: true },
                  'Staff payout approval',
                  '`PATCH /api/wallet/payouts/:id` with `status: "completed"` transitions `pending_payout` to `completed` and removes it from the pending staff queue.',
                  { text: 'Manual E2E', badge: { label: 'E2E', tone: 'info' } },
                ],
              },
              {
                cells: [
                  { text: 'FIN-05', mono: true },
                  'Staff payout rejection with restoration',
                  '`PATCH /api/wallet/payouts/:id` with `status: "rejected"` locks the transaction row, updates status to `rejected`, and atomically restores `amount` to `users.credit_balance`.',
                  { text: 'Manual E2E', badge: { label: 'E2E', tone: 'info' } },
                ],
              },
            ],
          },
        },
      ],
    },
    {
      id: 'ops-scalability-tests',
      title: '6. Floor Operations, Scalability & UI Resilience (OPS-01–OPS-06 & SCALE-01–SCALE-06)',
      summary:
        'Operational workflows alongside pagination, FULLTEXT search, dynamic cubicle scaling, and React UI resilience checks.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'subsection',
          title: 'A. Floor Operations & Booking Controls (OPS-01–OPS-06)',
          blocks: [
            {
              type: 'table',
              table: {
                headers: ['ID', 'Scenario', 'Expected Behavior & Assertions', 'Verification'],
                rows: [
                  {
                    cells: [
                      { text: 'OPS-01', mono: true },
                      'Student self-service seat change',
                      '`POST /api/bookings/:id/change-seat` verifies ownership and `is_operational`, moves `allocation_date >= CURDATE()` slots atomically, and rejects conflicts (`409`).',
                      { text: 'Manual E2E', badge: { label: 'E2E', tone: 'info' } },
                    ],
                  },
                  {
                    cells: [
                      { text: 'OPS-02', mono: true },
                      'Staff mid-subscription reassignment',
                      '`POST /api/bookings/:id/reassign` moves remaining allocations to a conflict-free operational cubicle and rejects occupied targets (`409`).',
                      { text: 'Automated', badge: { label: 'Smoke', tone: 'shipped' } },
                    ],
                  },
                  {
                    cells: [
                      { text: 'OPS-03', mono: true },
                      'Maintenance ticket lifecycle',
                      'Student submits ticket (`POST /api/maintenance`), staff lists and resolves (`PATCH /api/maintenance/:id/resolve`); resolving an already-resolved ticket returns `400`.',
                      { text: 'Automated', badge: { label: 'Smoke', tone: 'shipped' } },
                    ],
                  },
                  {
                    cells: [
                      { text: 'OPS-04', mono: true },
                      'Global & student-tagged notices',
                      'Broadcasts (`target_user_id = NULL`) appear for all students; targeted notices appear only for the tagged student and staff (zero cross-user leakage).',
                      { text: 'Automated', badge: { label: 'Smoke', tone: 'shipped' } },
                    ],
                  },
                  {
                    cells: [
                      { text: 'OPS-05', mono: true },
                      'Dynamic pricing & shift timings parity',
                      'Admin edits in `/admin/pricing` (`PATCH /api/pricing-plans/:id`) immediately reflect on `/`, `Footer.tsx`, and `/dashboard/book` cards; `db:seed` (`INSERT IGNORE`) preserves manual changes and `second_half` defaults align to `02:00 PM – 08:00 PM`.',
                      { text: 'Automated + E2E', badge: { label: 'Smoke + E2E', tone: 'shipped' } },
                    ],
                  },
                  {
                    cells: [
                      { text: 'OPS-06', mono: true },
                      'Booking form controls & date parity',
                      'Selecting `Daily` auto-locks `Full Day` and disables half-day cards; Start Date and Read-Only End Date share `rounded-lg h-10` styling and `MMM d, yyyy` formatting.',
                      { text: 'Manual E2E', badge: { label: 'E2E', tone: 'info' } },
                    ],
                  },
                ],
              },
            },
          ],
        },
        {
          type: 'subsection',
          title: 'B. Scalability, Pagination & UI Resilience (SCALE-01–SCALE-06)',
          blocks: [
            {
              type: 'table',
              table: {
                headers: ['ID', 'Capability', 'Expected Behavior & Assertions', 'Verification'],
                rows: [
                  {
                    cells: [
                      { text: 'SCALE-01', mono: true },
                      'Server-side pagination & `FULLTEXT` search',
                      '`GET /api/users` and `GET /api/bookings` support `?page=&limit=&search=` returning `{ data, pagination }`; `FULLTEXT INDEX ft_users_name_email` handles `>= 3` char boolean-mode terms and prefix `LIKE` handles shorter queries while preserving backwards-compatible responses when `page` is omitted.',
                      { text: 'Manual + API', badge: { label: 'Verified', tone: 'shipped' } },
                    ],
                  },
                  {
                    cells: [
                      { text: 'SCALE-02', mono: true },
                      '`<DataTable />` sorting & page-jump',
                      'Reusable `<DataTable />` (`src/components/ui/data-table.tsx`) cycles `asc`/`desc`/`none` sorts, switches page sizes (`10`/`25`/`50`/`100`), renders opaque sticky headers, and clamps `"Go to page"` numeric jumps (`1`–`totalPages`) on `Enter` or `blur`.',
                      { text: 'Manual E2E', badge: { label: 'E2E', tone: 'info' } },
                    ],
                  },
                  {
                    cells: [
                      { text: 'SCALE-03', mono: true },
                      'Dynamic cubicle capacity scaling (`1`–`500`)',
                      'Admin-only `POST /api/seats/capacity` inserts sequential cubicles on scale-up and safely removes unused trailing cubicles on scale-down—stopping with a clear `warning` if booking or maintenance history blocks deletion.',
                      { text: 'Manual + API', badge: { label: 'Verified', tone: 'shipped' } },
                    ],
                  },
                  {
                    cells: [
                      { text: 'SCALE-04', mono: true },
                      'Floor map filters, natural sorting & large-grid ergonomics',
                      'Cubicles sort naturally (`C1`, `C2`, ..., `C10`, `C100`); student `/dashboard/book` provides client-side `useMemo` status pills (`All`, `Available`, `Booked`, `Offline`), sort options (`Cubicle ID Asc/Desc`, `Available First`), quick ID search with `Reset Filters`, bounded tall scroll viewport, and 50-cubicle block pills above `30` cubicles.',
                      { text: 'Manual E2E', badge: { label: 'E2E', tone: 'info' } },
                    ],
                  },
                  {
                    cells: [
                      { text: 'SCALE-05', mono: true },
                      'Post-booking cubicle deselection',
                      'Immediately after `POST /api/bookings` succeeds, `selectedSeatId` resets to `null` and stale self-conflict alerts stay suppressed until the student changes inputs or selects another cubicle.',
                      { text: 'Manual E2E', badge: { label: 'E2E', tone: 'info' } },
                    ],
                  },
                  {
                    cells: [
                      { text: 'SCALE-06', mono: true },
                      'Nested route isolation & mobile responsiveness (`360px`–`430px`)',
                      'Shared `admin/layout.tsx` and `dashboard/layout.tsx` keep one focused section per URL, mobile hamburger drawer in `Navbar.tsx`, `renderMobileCard` stacked views below `md`, `grid-cols-2` phone cubicle grids, and zero horizontal overflow.',
                      { text: 'Manual E2E', badge: { label: 'E2E', tone: 'info' } },
                    ],
                  },
                ],
              },
            },
          ],
        },
      ],
    },
    {
      id: 'release-gate-checklist',
      title: '7. Production Release Gate Checklist',
      summary:
        'Mandatory sign-off criteria before deploying `study-space-frontend` (Vercel) and `study-space-backend` (Render Singapore).',
      badge: { label: 'Release Gate', tone: 'proposed' },
      blocks: [
        {
          type: 'table',
          table: {
            headers: ['Gate Item', 'Verification Check', 'Pass Requirement'],
            rows: [
              { cells: ['1. Dual-Repo Production Build', 'Run `npm run build` in both `study-space-backend` (`tsc`) and `study-space-frontend` (`next build --webpack`)', 'Zero TypeScript, static-generation, or bundler errors'] },
              { cells: ['2. Integration Smoke Suite', 'Run `npx tsx tests/smoke.ts` against running backend + seeded MySQL', '100% pass rate with full test-row cleanup'] },
              { cells: ['3. Tailwind v4 Animation Check', 'Inspect `study-space-frontend/src/app/globals.css`', '`@plugin "tailwindcss-animate";` preserved intact'] },
              { cells: ['4. Public Health Probe', 'Call `GET /api/health` on Render production URL', 'Returns `200 OK` with `{ status: "ok", timestamp }`'] },
              { cells: ['5. CORS, Frontend URL & DB TLS', 'Verify Render env (`CORS_ORIGIN`, `FRONTEND_URL`, `DB_SSL=true`, `RESEND_API_KEY`, `EMAIL_FROM`) & Vercel `NEXT_PUBLIC_API_URL`', 'Exact Vercel origin allowed; TLS MySQL active; reset emails deliver'] },
              { cells: ['6. Admin Credential Rotation', 'Verify seeded `admin@library.com` account password in production', 'Default `Admin@123` rotated immediately via `Change password`'] },
              { cells: ['7. Secrets & `.env` Git Exclusion', 'Inspect `git status` and `.gitignore` in both repositories', 'Zero `.env` or secret files committed to Git'] },
            ],
          },
        },
      ],
    },
  ],
};
