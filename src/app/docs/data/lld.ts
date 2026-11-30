import type { EngineeringDoc } from './types';

export const lldDoc: EngineeringDoc = {
  id: 'lld',
  title: 'Low-Level Architecture Document (LLD)',
  shortTitle: 'LLD',
  subtitle:
    'Exact repository file trees, ER schema, closure-skipping pseudocode, deadlock-free lock ordering, collision matrices, JSON contracts, ASCII sequence diagrams, and proposed InnoDB indexing.',
  version: 'v3.0 (Production)',
  lastUpdated: 'Nov 2026',
  audience: 'Software Engineers & Database Maintainers',
  metadata: [
    { label: 'Lock Strategy', value: 'Fixed 5-Table `FOR UPDATE` Order' },
    { label: 'Date Format', value: 'UTC `YYYY-MM-DD` / `MMM d, yyyy`' },
    { label: 'DB Driver', value: '`mysql2/promise` Raw SQL' },
    { label: 'Error Codes', value: '`200`–`500` Deterministic JSON' },
  ],
  sections: [
    {
      id: 'directory-trees',
      title: '1. Codebase Directory Trees',
      summary:
        'Verified module layout across both `study-space-backend` and `study-space-frontend`.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'callout',
          callout: {
            variant: 'info',
            title: 'Codebase Blueprints (GitHub)',
            body: 'Frontend Repository: https://github.com/Abhishek-Kujur/study-space-frontend · Backend Repository: https://github.com/Abhishek-Kujur/study-space-backend',
          },
        },
        {
          type: 'code',
          codeBlock: {
            title: 'study-space-backend/ & study-space-frontend/ Directory Layout',
            language: 'text',
            code: `study-space-backend/
├── backend-specs.md
├── package.json              # Express 5, mysql2, bcrypt, jsonwebtoken, tsx
├── schema.sql                # v1 baseline 5-table DDL + C1-C20 + pricing seed
├── scripts/db-init.js        # Legacy schema initializer
├── tests/smoke.ts            # Integration smoke suite (auth, booking, wallet, closures)
└── src/
    ├── index.ts              # Express app, native CORS_ORIGIN, route mounts, /api/health
    ├── db.ts                 # mysql2/promise pool (connectionLimit: 10, DB_SSL)
    ├── types/index.ts        # JwtPayload, UserRole, Express Request augmentation
    ├── middleware/
    │   ├── auth.ts           # authenticate (JWT + live DB check) & authorizeRoles
    │   └── rateLimiter.ts    # Sliding-window IP/email rate limiters (429 + Retry-After)
    ├── utils/
    │   ├── bookingSchedule.ts# calculateBookingSchedule (closure-skipping UTC loop)
    │   └── dateHelpers.ts    # expandDateRange, isValidDate, todayUTC
    ├── routes/               # auth, bookings, closures, maintenance, notices, pricing-plans, seats, users, wallet
    ├── controllers/          # Business logic & ACID transactions per domain
    └── scripts/
        ├── migrate.ts        # Idempotent v2 tables, shift normalization & composite indexes
        ├── seed.ts           # Idempotent INSERT IGNORE admin, C1-C20 seats, 7 pricing_plans
        └── seed-demo.ts      # Dev-only sample dataset

study-space-frontend/
├── frontend-specs.md
├── components.json           # Shadcn base-luma / mauve preset (lucide icons)
├── next.config.ts            # Local /api/:path* rewrite -> localhost:5000/api
└── src/
    ├── lib/
    │   ├── api.ts            # Singleton Axios ApiClient + Bearer token interceptor
    │   ├── shiftHours.ts     # Dynamic pricing_plans formatter & public schedule defaults
    │   └── utils.ts          # cn() class helper
    ├── context/AuthContext.tsx
    ├── components/
    │   ├── Providers.tsx     # ThemeProvider + AuthProvider + react-hot-toast
    │   ├── Navbar.tsx        # Role-aware desktop nav + mobile drawer + theme + password
    │   ├── Footer.tsx        # Live operating hours from /api/pricing-plans
    │   ├── ChangePasswordModal.tsx # Mobile-scrollable RHF dialog
    │   └── ui/               # badge, button, calendar, card, data-table (table + mobile cards), date-picker, form, input, label, popover, select, table
    └── app/
        ├── layout.tsx & globals.css (@plugin "tailwindcss-animate";)
        ├── page.tsx          # Public landing with live pricing/shift hours & /docs CTA
        ├── (auth)/           # login, register, forgot-password, reset-password
        ├── (dashboard)/
        │   ├── dashboard/    # layout.tsx (Notices banner + Report Issue) + passes, book, wallet
        │   └── admin/        # layout.tsx (sidebar + badges) + students, staff, cubicles, maintenance, closures, payouts, notices, pricing
        └── docs/             # Mobile-responsive User Guides & Engineering Docs portal`,
          },
        },
      ],
    },
    {
      id: 'er-and-schedule',
      title: '2. Database ER Design & Closure-Skipping Algorithm',
      summary:
        'Visual 10-table entity model and exact UTC closure-skipping loop from `src/utils/bookingSchedule.ts`.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'diagram',
          diagramId: 'er-schema',
        },
        {
          type: 'code',
          codeBlock: {
            title: 'src/utils/bookingSchedule.ts — Closure-Skipping Active-Day Calculation',
            language: 'typescript',
            code: `const ACTIVE_DAYS = { daily: 1, weekly: 7, monthly: 30 } as const;

export async function calculateBookingSchedule(
  db: Pick<Pool, 'query'>,
  startDate: string,
  duration: 'daily' | 'weekly' | 'monthly',
  lockClosures = false
) {
  // Shared lock inside booking transaction prevents concurrent closure inserts
  const [rows] = await db.query(
    \`SELECT DATE_FORMAT(closure_date, '%Y-%m-%d') AS date_key
     FROM library_closures WHERE closure_date >= ?
     \${lockClosures ? 'LOCK IN SHARE MODE' : ''}\`,
    [startDate]
  );
  const closures = new Set(rows.map((r) => r.date_key));
  if (closures.has(startDate)) return null; // Caller returns 409 Conflict

  const activeDays = ACTIVE_DAYS[duration];
  const allocationDates: string[] = [];
  let closedDaysSkipped = 0;
  const day = new Date(\`\${startDate}T00:00:00Z\`);

  while (allocationDates.length < activeDays) {
    const date = day.toISOString().slice(0, 10);
    if (closures.has(date)) closedDaysSkipped++;
    else allocationDates.push(date);
    day.setUTCDate(day.getUTCDate() + 1);
  }

  return {
    allocationDates,
    endDate: allocationDates[allocationDates.length - 1],
    activeDays,
    closedDaysSkipped,
  };
}`,
          },
        },
      ],
    },
    {
      id: 'locking-collision-matrices',
      title: '3. Lock Ordering & Shift Collision Matrices',
      summary:
        'Deadlock-free lock acquisition sequence and dual-layer (cubicle + student) shift rules.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'callout',
          callout: {
            variant: 'info',
            title: 'Strict Deadlock-Free Lock Order (`POST /api/bookings`)',
            body: 'Every booking transaction acquires locks in the deterministic order: `1. pricing_plans` (`LOCK IN SHARE MODE`) → `2. library_closures` (`LOCK IN SHARE MODE`) → `3. users` (`FOR UPDATE`, serializing the student) → `4. seats` (`FOR UPDATE`) → `5. seat_allocations` (`FOR UPDATE` for student passes, then target cubicle slots).',
          },
        },
        {
          type: 'diagram',
          diagramId: 'lock-order',
        },
        {
          type: 'table',
          table: {
            caption: 'Table A: Cubicle Shift Collision Matrix (`conflictingShifts()`)',
            headers: ['Requested Shift', 'Blocked Existing Shifts on Same Seat & Date', 'Compatible Shift'],
            rows: [
              { cells: [{ text: '`full`', mono: true }, '`full`, `first_half`, `second_half`', 'None (requires empty day)'] },
              { cells: [{ text: '`first_half`', mono: true }, '`full`, `first_half`', '`second_half`'] },
              { cells: [{ text: '`second_half`', mono: true }, '`full`, `second_half`', '`first_half`'] },
            ],
          },
        },
        {
          type: 'table',
          table: {
            caption: 'Table B: Student Self-Collision Matrix (`findStudentConflict()`)',
            headers: ['Student Holds on Any Open Date', 'Incoming Request', 'Result'],
            rows: [
              {
                highlight: 'danger',
                cells: ['`full` OR (`first_half` + `second_half`)', 'Any (`daily`, `weekly`, `monthly`)', '`409 Conflict` — Full day already covered'],
              },
              {
                highlight: 'danger',
                cells: ['`first_half` (or `second_half`)', 'Duplicate `first_half` (or `second_half`)', '`409 Conflict` — Duplicate shift'],
              },
              {
                highlight: 'danger',
                cells: ['Any active/upcoming allocation', '`weekly` or `monthly` with `full` shift', '`409 Conflict` — Multi-day Full Day overlap'],
              },
              {
                highlight: 'warning',
                cells: ['Single half-shift (`first_half` or `second_half`)', '`daily` with `full` shift', 'Allowed — Amber extra-cost warning in UI; no day cap'],
              },
              {
                highlight: 'success',
                cells: ['Single half-shift', 'Complementary half-shift', 'Allowed — Proceeds directly'],
              },
            ],
          },
        },
      ],
    },
    {
      id: 'middleware-frontend-internals',
      title: '4. Middleware & Frontend Internals',
      summary:
        'Authentication middleware pipeline, `ApiClient` interceptors, pass partitioning, and unified date controls.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'list',
          list: {
            items: [
              {
                label: '`authenticate` Pipeline (`src/middleware/auth.ts`)',
                text: 'Extracts `Bearer <token>`, verifies signature with `JWT_SECRET` (`401` on invalid/expired), then queries `SELECT status, deleted_at FROM users WHERE id = ? LIMIT 1`. Returns `401` if user row is missing, `403` if `status === "blacklisted"` or `deleted_at !== null`, and attaches live `status` to `req.user`.',
              },
              {
                label: 'Axios `ApiClient` (`src/lib/api.ts`)',
                text: 'Singleton configured with `process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"`. Request interceptor reads `lms_token` from `localStorage` and injects `Authorization: Bearer ...`. Initial mount validation in `AuthContext` clears invalid tokens via `GET /auth/me`.',
              },
              {
                label: 'Student Pass Partitioning (`dashboard/passes/page.tsx`)',
                text: 'Partitions `/bookings/my` results against today\'s `YYYY-MM-DD` date: **Current Active** (`start_date <= today && end_date >= today`), **Upcoming Subscriptions** (`start_date > today`, sorted chronologically with countdown badges), and **Subscription History** (`end_date < today`).',
              },
              {
                label: 'Unified Date Controls (`src/components/ui/date-picker.tsx`)',
                text: '`DatePicker` and `ReadOnlyDate` share `dateFieldClassName` (`h-10 rounded-lg border`), calendar icon, and `date-fns` `format(date, "MMM d, yyyy")` formatting. Closed dates from `GET /api/closures` receive red strikethrough modifiers and disabled status.',
              },
              {
                label: 'Reusable `DataTable<T>` Framework & Mobile Card Rendering (`src/components/ui/data-table.tsx`)',
                text: 'Built on Shadcn `Table` primitives with strongly-typed `DataTableColumn<T>` definitions, `asc` -> `desc` -> `none` header sorting, configurable page size (`10`/`25`/`50`/`100`), `First`/`Previous`/`Next`/`Last` navigation, a clamped direct `"Go to page"` numeric jump input (`Enter`/`onBlur`), opaque sticky-header (`bg-card`) bounded scroll containers on desktop (`hidden md:block`), and optional `renderMobileCard` stacked cards below `md` (`md:hidden`).',
              },
              {
                label: 'Nested Role Portals, Pinned Notices & Horizontal/8-4 Booking Grid (`admin/*`, `dashboard/*`)',
                text: 'Both `/admin/*` (8 dedicated routes under `AdminPortalProvider`) and `/dashboard/*` (3 routes under `StudentPortalProvider` inside a `max-w-7xl` shell with pinned/dismissible Notices banner + quick `Report Issue` modal) keep hooks unconditional, enforce role guards in shared `layout.tsx` shells, and synchronize live sidebar badges. `/dashboard/book` uses a `lg:grid-cols-12` layout with a horizontal 3-column Step 1 (`lg:col-span-12`) above a Row 2 split (`lg:col-span-8` spacious `grid-cols-2 sm:grid-cols-3 xl:grid-cols-4` floor map in a `max-h-[440px] lg:max-h-[500px]` scroll viewport with client-side `useMemo` filter/sort/search controls, beside a `lg:col-span-4 lg:sticky lg:top-20` receipt `Booking Summary`).',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'api-payloads',
      title: '5. Key JSON Payloads & HTTP Status Code Semantics',
      summary:
        'Representative request/response shapes and standardized API error codes.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'code',
          codeBlock: {
            title: 'POST /api/bookings — Request & 201 Created Response',
            language: 'json',
            code: `// Request
{
  "seat_id": 4,
  "pricing_plan_id": 5,
  "start_date": "2026-11-23",
  "shift": "full",
  "use_wallet_credit": true
}

// 201 Created Response
{
  "message": "Booking created successfully.",
  "subscription": {
    "id": 42,
    "user_id": 18,
    "seat_id": 4,
    "pricing_plan_id": 5,
    "seat_identifier": "C4",
    "plan_name": "Monthly — Full Day",
    "price": "3500.00",
    "wallet_discount": 180,
    "amount_paid": 3320,
    "start_date": "2026-11-23",
    "end_date": "2026-12-24",
    "shift": "full",
    "payment_status": "completed",
    "days_booked": 30,
    "closed_days_skipped": 2
  }
}`,
          },
        },
        {
          type: 'code',
          codeBlock: {
            title: 'GET /api/seats/availability & POST /api/bookings/:id/change-seat',
            language: 'json',
            code: `// GET /api/seats/availability?start_date=2026-11-23&pricing_plan_id=2 -> 200 OK
{
  "query": {
    "start_date": "2026-11-23",
    "end_date": "2026-12-01",
    "shift": "full",
    "active_days": 7,
    "closed_days_skipped": 2,
    "allocation_dates": ["2026-11-23", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01"]
  },
  "available_count": 18,
  "seats": [{ "id": 1, "seat_identifier": "C1", "is_operational": true }]
}

// POST /api/bookings/42/change-seat -> Request & 200 OK
// Request: { "new_seat_id": 9 }
{
  "message": "Cubicle changed successfully.",
  "subscription_id": 42,
  "seat_id": 9,
  "seat_identifier": "C9",
  "allocations_moved": 28
}`,
          },
        },
        {
          type: 'code',
          codeBlock: {
            title: 'POST /api/closures & POST /api/auth/change-password',
            language: 'json',
            code: `// POST /api/closures -> Request & 201 Created
// Request: { "start_date": "2026-11-24", "end_date": "2026-11-25", "reason": "Annual maintenance" }
{
  "message": "Closure dates created and affected users credited.",
  "closure_ids": [11, 12],
  "closures_created": 2,
  "allocations_removed": 14
}

// POST /api/seats/capacity -> Request & 200 OK
// Request: { "target_count": 25 }
{
  "previous_count": 20,
  "current_count": 25,
  "added": 5,
  "removed": 0,
  "warning": null
}

// GET /api/users?role=student&page=1&limit=50&search=&status=active -> 200 OK
{
  "data": [{ "id": 18, "name": "Student Name", "email": "student@example.com", "role": "student", "status": "active", "credit_balance": "0.00" }],
  "pagination": { "page": 1, "limit": 50, "total": 1, "totalPages": 1 }
}

// POST /api/auth/change-password -> Request & 200 OK
// Request: { "currentPassword": "OldPassword123", "newPassword": "NewPassword456" }
{ "message": "Password changed successfully." }`,
          },
        },
        {
          type: 'table',
          table: {
            caption: 'HTTP Status Code Semantics',
            headers: ['Code', 'Meaning in StudySpace API', 'Typical Triggers'],
            rows: [
              { cells: [{ text: '`200`', mono: true }, 'OK', 'Successful read, status update, seat change, password reset/change, or already-closed range.'] },
              { cells: [{ text: '`201`', mono: true }, 'Created', 'New user, manager, booking subscription, closure insertion, payout request, notice, or ticket.'] },
              { cells: [{ text: '`400`', mono: true }, 'Bad Request', 'Self status/delete attempt, empty update body, insufficient wallet balance, already resolved ticket.'] },
              { cells: [{ text: '`401`', mono: true }, 'Unauthorized', 'Missing/invalid/expired JWT, wrong login password, or wrong `currentPassword`.'] },
              { cells: [{ text: '`403`', mono: true }, 'Forbidden', 'Role mismatch (e.g. staff booking), blacklisted/soft-deleted live check, non-owner `change-seat`.'] },
              { cells: [{ text: '`404`', mono: true }, 'Not Found', 'Missing user, seat, pricing plan, subscription, payout, notice, or maintenance ticket.'] },
              { cells: [{ text: '`409`', mono: true }, 'Conflict', 'Duplicate email, closed `start_date`, seat offline, cubicle shift conflict, or student self-collision.'] },
              { cells: [{ text: '`422`', mono: true }, 'Unprocessable Entity', 'Native payload validation error (invalid `YYYY-MM-DD`, past date, short password, invalid ID).'] },
              { cells: [{ text: '`429`', mono: true }, 'Too Many Requests', 'Sliding-window rate limiter triggered on `/api/auth/login` (`10`/15m) or `/api/auth/forgot-password` (`3`/15m per IP & email) with `Retry-After` header.'] },
              { cells: [{ text: '`500`', mono: true }, 'Internal Server Error', 'Unhandled exception caught by global error middleware (DB rollback executed cleanly).'] },
            ],
          },
        },
      ],
    },
    {
      id: 'sequence-diagrams',
      title: '6. Core Transaction Sequence Diagrams',
      summary:
        'Step-by-step execution traces for concurrent booking, student seat change, closure/payout reversal, and 15-minute recovery.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'diagram',
          diagramId: 'seq-booking-lock',
        },
        {
          type: 'diagram',
          diagramId: 'seq-seat-change',
        },
        {
          type: 'diagram',
          diagramId: 'seq-closure-refund',
        },
        {
          type: 'diagram',
          diagramId: 'seq-password-reset',
        },
      ],
    },
    {
      id: 'proposed-indexing',
      title: '7. Database Indexing Strategy & InnoDB Lock Granularity',
      summary:
        'Shipped composite scaling indexes in `migrate.ts` plus additional covering-index candidates for commercial-tier reporting.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'callout',
          callout: {
            variant: 'info',
            title: 'Shipped Composite & Full-Text Scaling Indexes (`src/scripts/migrate.ts`)',
            badge: { label: 'Shipped', tone: 'shipped' },
            body: 'Alongside the baseline `schema.sql` indexes (`uq_seat_date_shift`, `idx_alloc_seat_date_shift`, `idx_alloc_sub_date`, `idx_sub_user_dates`, `idx_sub_dates`), `migrate.ts` checks `information_schema.STATISTICS` and idempotently ensures `idx_alloc_seat_date_shift`, `idx_alloc_sub_date`, `idx_allocations_date_seat_shift`, `idx_sub_user_dates`, `idx_subscriptions_user_dates`, `idx_subscriptions_created_at`, `idx_users_role_deleted_created`, and `FULLTEXT INDEX ft_users_name_email`.',
          },
        },
        {
          type: 'code',
          codeBlock: {
            title: 'Shipped Composite & Full-Text Scaling Index DDL (`schema.sql` & `migrate.ts`)',
            language: 'sql',
            badge: { label: 'Shipped', tone: 'shipped' },
            code: `-- Narrow seat-first collision checks, seat swaps, and date-first cleanup scans
CREATE INDEX idx_alloc_seat_date_shift ON seat_allocations (seat_id, allocation_date, shift);
CREATE INDEX idx_alloc_sub_date ON seat_allocations (subscription_id, allocation_date);
CREATE INDEX idx_allocations_date_seat_shift ON seat_allocations (allocation_date, seat_id, shift);

-- Speed up student subscription date-range queries and paginated newest-first listings
CREATE INDEX idx_sub_user_dates ON subscriptions (user_id, start_date, end_date);
CREATE INDEX idx_subscriptions_user_dates ON subscriptions (user_id, start_date, end_date);
CREATE INDEX idx_subscriptions_created_at ON subscriptions (created_at);

-- Accelerate paginated directory sorting and BOOLEAN MODE prefix/full-text searches
CREATE INDEX idx_users_role_deleted_created ON users (role, deleted_at, created_at);
CREATE FULLTEXT INDEX ft_users_name_email ON users (name, email);`,
          },
        },
        {
          type: 'prose',
          paragraphs: [
            '**Hybrid Prefix & Full-Text User Search (`GET /api/users`):** When `search` is supplied, `listUsers` strips `BOOLEAN MODE` operators (`[+\\-><()~*"@]`) and extracts alphanumeric tokens of length `>= 3`. When valid tokens exist, it filters with `(MATCH(name, email) AGAINST (? IN BOOLEAN MODE) OR email LIKE ?)` using `+token*` prefix wildcards and `${trimmed}%`; for shorter 1–2 character terms, it falls back to prefix `(name LIKE ? OR email LIKE ?)` (`${trimmed}%`) so InnoDB avoids full-table leading-wildcard `%...%` scans.',
          ],
        },
        {
          type: 'code',
          codeBlock: {
            title: 'Additional Future Composite Index Candidates',
            language: 'sql',
            badge: { label: 'Proposed Optimization', tone: 'proposed' },
            code: `-- Tighten remaining-allocation seat swaps and wallet payout queue scans
ALTER TABLE seat_allocations
  ADD INDEX idx_seat_alloc_sub_date (subscription_id, allocation_date);

ALTER TABLE subscriptions
  ADD INDEX idx_sub_user_status_dates (user_id, payment_status, end_date, start_date);

ALTER TABLE wallet_transactions
  ADD INDEX idx_wallet_user_created (user_id, created_at DESC),
  ADD INDEX idx_wallet_payout_queue (type, status, created_at ASC);`,
          },
        },
        {
          type: 'prose',
          paragraphs: [
            '**Why Composite Indexes Matter for InnoDB Lock Granularity:** Under `REPEATABLE READ`, InnoDB locks *every index record it scans* during a `SELECT ... FOR UPDATE` query. When queries filter by date/cubicle/shift or paginated user roles without a matching composite prefix index, InnoDB may scan broader single-column ranges and hold unnecessary next-key locks—blocking unrelated concurrent bookings. Composite indexes ensure InnoDB touches and locks only the exact target rows.',
          ],
        },
      ],
    },
  ],
};
