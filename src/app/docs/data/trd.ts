import type { EngineeringDoc } from './types';

export const trdDoc: EngineeringDoc = {
  id: 'trd',
  title: 'Technical Requirements Document (TRD)',
  shortTitle: 'TRD',
  subtitle:
    'Two-repository cloud topology, zero-bloat stack constraints, 10-table MySQL 8 schema, ACID locking engine, complete REST API contract reference, and Render/Vercel production configuration.',
  version: 'v3.0 (Production)',
  lastUpdated: 'Nov 2026',
  audience: 'Backend, Frontend & DevOps Engineers',
  metadata: [
    { label: 'Frontend Host', value: 'Vercel (`study-space-frontend`)' },
    { label: 'Backend Host', value: 'Render Singapore (`study-space-backend`)' },
    { label: 'Database', value: 'Managed MySQL 8 (`DB_SSL=true`)' },
    { label: 'Email Delivery', value: 'Resend REST (`fetch`, no SDK)' },
  ],
  sections: [
    {
      id: 'topology-stack',
      title: '1. Repository Topology, Stack & Zero-Bloat Constraints',
      summary:
        'Decoupled two-repository architecture built with strict dependency discipline.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'table',
          table: {
            headers: ['Layer / Repo', 'Technology Stack', 'Strict Engineering Boundary'],
            rows: [
              {
                cells: [
                  { text: '[study-space-frontend](https://github.com/Abhishek-Kujur/study-space-frontend)', mono: false },
                  'Next.js 16 App Router, React 19, TypeScript 5, Tailwind CSS v4 (`@tailwindcss/postcss`), Shadcn UI (`base-luma` / mauve Preset `b6a2WHJ20`), `lucide-react`, `axios`, `react-hook-form`, `date-fns`, `react-day-picker`, `next-themes`, `react-hot-toast`',
                  '**NO Zod**, **NO `@hookform/resolvers`**, **NO** external diagram/state libraries; keep `@plugin "tailwindcss-animate";` intact in `globals.css`.',
                ],
              },
              {
                cells: [
                  { text: '[study-space-backend](https://github.com/Abhishek-Kujur/study-space-backend)', mono: false },
                  'Node.js, Express 5, TypeScript (`tsx` runtime), `mysql2/promise`, `jsonwebtoken`, `bcrypt` (12 rounds), `dotenv`, native `fetch`',
                  '**NO ORMs** (no Prisma/TypeORM/Sequelize), **NO Zod**, **NO `resend` npm package**, **NO `ts-node-dev`** (`tsx` only).',
                ],
              },
              {
                cells: [
                  { text: 'Managed MySQL 8', mono: true },
                  'InnoDB storage engine, `utf8mb4_unicode_ci`, pool `connectionLimit: 10`, TLS via `DB_SSL=true`',
                  'Raw parameterized SQL queries (`?` placeholders) + explicit `beginTransaction()` / `SELECT ... FOR UPDATE` locks.',
                ],
              },
            ],
          },
        },
        {
          type: 'callout',
          callout: {
            variant: 'info',
            title: 'Resend REST Integration Without Extra SDKs',
            body: 'Password reset emails in production (`NODE_ENV=production`) are dispatched using Node\'s built-in `fetch` directly against `https://api.resend.com/emails` with a 5-second `AbortSignal.timeout(5_000)`—keeping `package.json` free of third-party mailer packages.',
          },
        },
      ],
    },
    {
      id: 'mysql-schema',
      title: '2. 10-Table MySQL Schema & Lifecycle Scripts',
      summary:
        'Normalized InnoDB schema combining the v1 baseline (`schema.sql`) and v2 operational migration (`migrate.ts`).',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'table',
          table: {
            headers: ['Table', 'Origin', 'Key Columns & Constraints', 'Relationships & Notes'],
            rows: [
              {
                cells: [
                  { text: '`users`', mono: true },
                  'v1 + v2',
                  '`id` PK, `name`, `email` UQ, `password_hash`, `role` (`admin|manager|student`), `status` (`active|inactive|blacklisted`), `credit_balance` `DECIMAL(10,2)`, `deleted_at` `DATETIME NULL`',
                  'Indexes: `uq_users_email`, `idx_users_role`, `idx_users_status`. Soft-deletes preserve historical FKs.',
                ],
              },
              {
                cells: [
                  { text: '`seats`', mono: true },
                  'v1',
                  '`id` PK, `seat_identifier` UQ (`C1`–`C20`, aliased as `seat_number`), `is_operational` `BOOLEAN`',
                  'Referenced by `subscriptions`, `seat_allocations`, and `maintenance_requests` (`RESTRICT`).',
                ],
              },
              {
                cells: [
                  { text: '`pricing_plans`', mono: true },
                  'v1 + v2',
                  '`id` PK, `name`, `duration_type` (`daily|weekly|monthly`), `shift_type` (`full|first_half|second_half`), `price` `DECIMAL(10,2)`, `is_active`, `start_time`, `end_time`',
                  'Unique `(duration_type, shift_type)`. Daily + Full-only constraint is enforced at the API layer.',
                ],
              },
              {
                cells: [
                  { text: '`subscriptions`', mono: true },
                  'v1 + v2',
                  '`id` PK, `user_id` FK, `seat_id` FK, `pricing_plan_id` FK, `start_date`, `end_date`, `shift`, `payment_status` (`pending|completed`), `amount_paid` `DECIMAL(10,2)`',
                  'FKs to `users`, `seats`, `pricing_plans` (`ON DELETE RESTRICT ON UPDATE CASCADE`).',
                ],
              },
              {
                cells: [
                  { text: '`seat_allocations`', mono: true },
                  'v1',
                  '`id` PK, `seat_id` FK, `subscription_id` FK, `allocation_date` `DATE`, `shift` (`full|first_half|second_half`)',
                  '`UNIQUE uq_seat_date_shift(seat_id, allocation_date, shift)`. `subscription_id` uses `ON DELETE CASCADE`.',
                ],
              },
              {
                cells: [
                  { text: '`password_resets`', mono: true },
                  'v2',
                  '`id` PK, `user_id` FK, `token` UQ (64-char hex), `expires_at` `DATETIME`',
                  '`user_id` uses `ON DELETE CASCADE`. Single-use; prior user tokens deleted on issue.',
                ],
              },
              {
                cells: [
                  { text: '`library_closures`', mono: true },
                  'v2',
                  '`id` PK, `closure_date` `DATE` UQ, `reason` `VARCHAR(255)`, `created_by` FK',
                  '`created_by` references `users(id)` (`ON DELETE RESTRICT`). One row per closed date.',
                ],
              },
              {
                cells: [
                  { text: '`wallet_transactions`', mono: true },
                  'v2',
                  '`id` PK, `user_id` FK, `amount` `DECIMAL(10,2)`, `type` (`closure_credit|booking_deduction|refund_payout`), `status` (`completed|pending_payout|rejected`), `description`',
                  '`user_id` uses `ON DELETE RESTRICT`. Note: `updatePayoutStatus` references `updated_at`, which is omitted in `migrate.ts` unless added.',
                ],
              },
              {
                cells: [
                  { text: '`notices`', mono: true },
                  'v2',
                  '`id` PK, `title` `VARCHAR(150)`, `content` `TEXT`, `target_user_id` `INT NULL` FK, `created_by` FK',
                  '`target_user_id` (`NULL` = global broadcast) uses `ON DELETE CASCADE`; `created_by` uses `RESTRICT`.',
                ],
              },
              {
                cells: [
                  { text: '`maintenance_requests`', mono: true },
                  'v2',
                  '`id` PK, `seat_id` FK, `user_id` FK, `issue_description` `TEXT`, `status` (`open|resolved`)',
                  '`seat_id` and `user_id` both use `ON DELETE RESTRICT`.',
                ],
              },
            ],
          },
        },
        {
          type: 'diagram',
          diagramId: 'er-schema',
        },
        {
          type: 'table',
          table: {
            caption: 'Seeded Pricing Plans & Shift Timings (`pricing_plans`)',
            headers: ['Tier', 'Duration', 'Shift', 'Price (INR)', 'Start Time', 'End Time'],
            rows: [
              { cells: ['Daily — Full Day', '1 Day', '`full`', { text: '₹180.00', mono: true }, { text: '08:00 AM', mono: true }, { text: '08:00 PM', mono: true }] },
              { cells: ['Weekly — First Half', '7 Days', '`first_half`', { text: '₹550.00', mono: true }, { text: '08:00 AM', mono: true }, { text: '02:00 PM', mono: true }] },
              { cells: ['Weekly — Second Half', '7 Days', '`second_half`', { text: '₹550.00', mono: true }, { text: '02:00 PM', mono: true }, { text: '08:00 PM', mono: true }] },
              { cells: ['Weekly — Full Day', '7 Days', '`full`', { text: '₹1,050.00', mono: true }, { text: '08:00 AM', mono: true }, { text: '08:00 PM', mono: true }] },
              { cells: ['Monthly — First Half', '30 Days', '`first_half`', { text: '₹1,800.00', mono: true }, { text: '08:00 AM', mono: true }, { text: '02:00 PM', mono: true }] },
              { cells: ['Monthly — Second Half', '30 Days', '`second_half`', { text: '₹1,800.00', mono: true }, { text: '02:00 PM', mono: true }, { text: '08:00 PM', mono: true }] },
              { cells: ['Monthly — Full Day', '30 Days', '`full`', { text: '₹3,500.00', mono: true }, { text: '08:00 AM', mono: true }, { text: '08:00 PM', mono: true }] },
            ],
          },
        },
        {
          type: 'table',
          table: {
            caption: 'Backend Database Lifecycle Scripts (`study-space-backend/package.json`)',
            headers: ['Script', 'Command', 'Scope & Behavior'],
            rows: [
              { cells: [{ text: '`db:init`', mono: true }, { text: '`node scripts/db-init.js`', mono: true }, 'Applies `schema.sql` (including `start_time`/`end_time` defaults and composite indexes) and seeds default admin.'] },
              { cells: [{ text: '`db:migrate`', mono: true }, { text: '`tsx src/scripts/migrate.ts`', mono: true }, 'Idempotently creates the 5 v2 tables, adds missing columns, normalizes legacy `second_half` `end_time` (`22:00:00`/`10:00 PM` → `20:00:00`/`08:00 PM`), and checks `information_schema.STATISTICS` before creating composite & full-text indexes.'] },
              { cells: [{ text: '`db:seed`', mono: true }, { text: '`tsx src/scripts/seed.ts`', mono: true }, 'Idempotently seeds admin (`admin@library.com`), cubicles `C1`–`C20`, and all 7 `pricing_plans` via `INSERT IGNORE` (preserving manual Admin price/shift edits).'] },
              { cells: [{ text: '`db:seed-demo`', mono: true }, { text: '`tsx src/scripts/seed-demo.ts`', mono: true }, 'Development-only demo dataset script (never executed in production deploys).'] },
            ],
          },
        },
        {
          type: 'table',
          table: {
            caption: 'Composite & Full-Text Scaling Indexes (`schema.sql` & `src/scripts/migrate.ts` via `information_schema.STATISTICS`)',
            headers: ['Table', 'Index Name', 'Columns', 'Purpose'],
            rows: [
              {
                cells: [
                  { text: '`seat_allocations`', mono: true },
                  { text: '`idx_alloc_seat_date_shift`', mono: true },
                  { text: '`(seat_id, allocation_date, shift)`', mono: true },
                  'Optimizes seat-first collision checks and seat availability filters.',
                ],
              },
              {
                cells: [
                  { text: '`seat_allocations`', mono: true },
                  { text: '`idx_alloc_sub_date`', mono: true },
                  { text: '`(subscription_id, allocation_date)`', mono: true },
                  'Accelerates remaining-date seat swaps and subscription reassignments.',
                ],
              },
              {
                cells: [
                  { text: '`seat_allocations`', mono: true },
                  { text: '`idx_allocations_date_seat_shift`', mono: true },
                  { text: '`(allocation_date, seat_id, shift)`', mono: true },
                  'Narrows date-first availability, closure cleanup, and `FOR UPDATE` collision scans.',
                ],
              },
              {
                cells: [
                  { text: '`subscriptions`', mono: true },
                  { text: '`idx_sub_user_dates` / `idx_subscriptions_user_dates`', mono: true },
                  { text: '`(user_id, start_date, end_date)`', mono: true },
                  'Accelerates student subscription history and date-range lookups.',
                ],
              },
              {
                cells: [
                  { text: '`subscriptions`', mono: true },
                  { text: '`idx_subscriptions_created_at`', mono: true },
                  { text: '`(created_at)`', mono: true },
                  'Eliminates table scans and filesorts on newest-first paginated `GET /api/bookings`.',
                ],
              },
              {
                cells: [
                  { text: '`users`', mono: true },
                  { text: '`idx_users_role_deleted_created`', mono: true },
                  { text: '`(role, deleted_at, created_at)`', mono: true },
                  'Optimizes paginated Student/Staff directory filters sorted by `created_at`.',
                ],
              },
              {
                cells: [
                  { text: '`users`', mono: true },
                  { text: '`ft_users_name_email`', mono: true },
                  { text: '`FULLTEXT (name, email)`', mono: true },
                  'Accelerates student directory and notice recipient searches via `BOOLEAN MODE` prefix tokens (`+token*`).',
                ],
              },
            ],
          },
        },
      ],
    },
    {
      id: 'security-transactions',
      title: '3. Security & Transactional Engine',
      summary:
        'Live JWT verification, enumeration-safe recovery, and ACID row-locking guarantees.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'list',
          list: {
            items: [
              {
                label: 'Live JWT Revocation',
                text: '`authenticate` verifies the Bearer token (`JWT_SECRET`, 7d default expiry) and immediately executes `SELECT status, deleted_at FROM users WHERE id = ? LIMIT 1`. Blacklisted or soft-deleted users are rejected with `403 Forbidden`.',
              },
              {
                label: 'Self-Action & Manager Scope Guards',
                text: 'Staff cannot change their own status or soft-delete themselves (`400`). Managers can only set student status to `blacklisted`; un-blacklisting and staff moderation require `admin` (`403`).',
              },
              {
                label: 'Enumeration-Safe 15-Minute Password Reset',
                text: '`POST /api/auth/forgot-password` always returns a generic `200 OK` message regardless of whether the email exists. For valid non-deleted users, it locks the user row `FOR UPDATE`, deletes prior tokens, and inserts a 64-char hex token expiring at `DATE_ADD(NOW(), INTERVAL 15 MINUTE)`. `reset-password` validates `expires_at > NOW()` and consumes the token atomically.',
              },
              {
                label: 'Closure-Skipping Algorithm',
                text: '`calculateBookingSchedule()` reads `library_closures` (`LOCK IN SHARE MODE` inside booking transactions), rejects a closed `start_date` (`null` → `409`), and advances UTC dates until `1`, `7`, or `30` open days are collected.',
              },
              {
                label: 'ACID Row Locking',
                text: 'Bookings, closures, seat changes, reassignments, and payout updates wrap all reads and writes in `conn.beginTransaction()` using `SELECT ... FOR UPDATE` and `try { ... } finally { conn.release(); }` rollback safety.',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'api-contracts',
      title: '4. Complete REST API Contract Reference',
      summary:
        'All registered `/api/*` endpoints grouped by domain, with auth guards and response semantics.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'subsection',
          title: 'Health & Authentication (`/api/health`, `/api/auth/*`)',
          blocks: [
            {
              type: 'table',
              table: {
                headers: ['Method', 'Endpoint', 'Auth / Role', 'Behavior & Key Codes'],
                rows: [
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/health`', mono: true }, 'Public', 'Returns `200` `{ status: "ok", timestamp }` without requiring DB or JWT.'] },
                  { cells: [{ text: 'POST', mono: true }, { text: '`/api/auth/register`', mono: true }, 'Public', 'Creates `student` (`status = inactive`, bcrypt 12 rounds), returns JWT (`201`, `409` duplicate, `422` validation).'] },
                  { cells: [{ text: 'POST', mono: true }, { text: '`/api/auth/login`', mono: true }, 'Public', 'Verifies bcrypt hash; rate-limited (`10` req / `15` min per IP -> `429` + `Retry-After`); blocks `blacklisted` (`403`) or `deleted_at IS NOT NULL` (`401`), returns JWT (`200`).'] },
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/auth/me`', mono: true }, 'Any authenticated', 'Returns current user profile including `credit_balance` after live status check (`200`).'] },
                  { cells: [{ text: 'POST', mono: true }, { text: '`/api/auth/register-manager`', mono: true }, 'Admin only', 'Provisions an `active` `manager` account (`201`, `409` duplicate).'] },
                  { cells: [{ text: 'POST', mono: true }, { text: '`/api/auth/forgot-password`', mono: true }, 'Public', 'Rate-limited (`3` req / `15` min per IP & normalized email -> `429`); issues 15-min token + async Resend email (prod) or console log (dev); returns generic `200`.'] },
                  { cells: [{ text: 'POST', mono: true }, { text: '`/api/auth/reset-password`', mono: true }, 'Public', 'Consumes valid unexpired token, updates `password_hash`, deletes token in one transaction (`200` / `400`).'] },
                  { cells: [{ text: 'POST', mono: true }, { text: '`/api/auth/change-password`', mono: true }, 'Any authenticated', 'Verifies `currentPassword` (`401` on mismatch), enforces new != current (`422`), updates hash (`200`).'] },
                ],
              },
            },
          ],
        },
        {
          type: 'subsection',
          title: 'Users, Seats & Pricing Plans (`/api/users/*`, `/api/seats/*`, `/api/pricing-plans/*`)',
          blocks: [
            {
              type: 'table',
              table: {
                headers: ['Method', 'Endpoint', 'Auth / Role', 'Behavior & Key Codes'],
                rows: [
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/users?role=&status=&search=&page=&limit=`', mono: true }, 'Manager, Admin', 'Lists non-deleted accounts; filters `role`, `status`, and hybrid search (`MATCH(name, email) AGAINST (? IN BOOLEAN MODE)` with `+token*` + prefix `email LIKE` for `>=3`-char tokens, or prefix `LIKE` for 1–2 chars). Returns `{ data, pagination }` when `page` is provided, or `{ users }` when omitted.'] },
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/users/:id`', mono: true }, 'Manager, Admin', 'Returns user profile (`404` if soft-deleted or missing).'] },
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/users/:id/history`', mono: true }, 'Manager, Admin', 'Returns joined subscription, seat, and plan history (`bookings`).'] },
                  { cells: [{ text: 'PATCH', mono: true }, { text: '`/api/users/:id/status`', mono: true }, 'Manager, Admin', 'Admin: `active|inactive|blacklisted`; Manager: student `blacklisted` only (`403` otherwise); self returns `400`.'] },
                  { cells: [{ text: 'DELETE', mono: true }, { text: '`/api/users/:id`', mono: true }, 'Admin only', 'Sets `deleted_at = CURRENT_TIMESTAMP` (`400` on self-delete).'] },
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/seats/availability`', mono: true }, 'Public', 'Accepts `start_date` + `pricing_plan_id` (closure-skipping schedule, `409` on closed start) or explicit `start_date`, `end_date`, `shift` for seat changes; ordered numerically by cubicle number.'] },
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/seats?date=&shift=`', mono: true }, 'Student, Mgr, Admin', 'Lists all cubicles sorted numerically (`CAST(SUBSTRING(seat_identifier, 2) AS UNSIGNED) ASC`) with `is_operational` and occupancy allocations for the target date/shift.'] },
                  { cells: [{ text: 'POST', mono: true }, { text: '`/api/seats/capacity`', mono: true }, 'Admin only', 'Scales sequential cubicles `C1`–`CN` (`1`–`500`) inside an ACID transaction; scale-down stops with a `warning` at the first cubicle holding bookings or maintenance history.'] },
                  { cells: [{ text: 'PATCH', mono: true }, { text: '`/api/seats/:id/operational`', mono: true }, 'Manager, Admin', 'Updates `is_operational` boolean (`422` if non-boolean, `404` if missing).'] },
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/pricing-plans`', mono: true }, 'Public', 'Lists active pricing plans (`is_active = TRUE`) ordered by `price ASC`.'] },
                  { cells: [{ text: 'PATCH', mono: true }, { text: '`/api/pricing-plans/:id`', mono: true }, 'Admin only', 'Updates any supplied `name`, `price`, `start_time`, `end_time`, or `is_active`.'] },
                ],
              },
            },
          ],
        },
        {
          type: 'subsection',
          title: 'Bookings, Closures, Wallet, Notices & Maintenance',
          blocks: [
            {
              type: 'table',
              table: {
                headers: ['Method', 'Endpoint', 'Auth / Role', 'Behavior & Key Codes'],
                rows: [
                  { cells: [{ text: 'POST', mono: true }, { text: '`/api/bookings`', mono: true }, 'Student only', 'Server computes closure-skipping `end_date`; enforces student self-collision & cubicle lock (`409` on conflict/closed start); optional wallet offset (`201`).'] },
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/bookings/my`', mono: true }, 'Student only', 'Returns own subscriptions joined to seat & plan plus remaining `allocation_dates` (`>= UTC_DATE()`).'] },
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/bookings?page=&limit=&search=`', mono: true }, 'Manager, Admin', 'Lists subscriptions; supports `payment_status`, `shift`, `seat_id`, `user_id`, `search`, and optional `page`/`limit` (`{ data, pagination }` when `page` is supplied; `{ count, bookings }` when omitted).'] },
                  { cells: [{ text: 'POST', mono: true }, { text: '`/api/bookings/:id/change-seat`', mono: true }, 'Student (Owner)', 'ACID move of remaining `allocation_date >= CURDATE()` slots to a new operational, conflict-free seat (`200` / `409`).'] },
                  { cells: [{ text: 'POST', mono: true }, { text: '`/api/bookings/:id/reassign`', mono: true }, 'Manager, Admin', 'Staff ACID reassignment of future allocations (`allocation_date >= CURDATE()`) to a new seat (`200` / `409`).'] },
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/closures`', mono: true }, 'Student, Mgr, Admin', 'Lists scheduled closures newest `closure_date` first (`YYYY-MM-DD`).'] },
                  { cells: [{ text: 'POST', mono: true }, { text: '`/api/closures`', mono: true }, 'Manager, Admin', 'Inserts single date or inclusive range (max 366 days), removes overlapping allocations, credits student wallets (`201` / `200`).'] },
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/wallet/my`', mono: true }, 'Student only', 'Returns current `credit_balance` and full `wallet_transactions` ledger newest first.'] },
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/wallet/balance`', mono: true }, 'Student only', 'Returns `{ credit_balance }`.'] },
                  { cells: [{ text: 'POST', mono: true }, { text: '`/api/wallet/redeem`', mono: true }, 'Student only', 'Deducts `amount` from `credit_balance` and inserts `refund_payout` / `pending_payout` (`201` / `400`).'] },
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/wallet/payouts`', mono: true }, 'Student, Mgr, Admin', 'Students see own payout history; staff see all `pending_payout` items joined to student details.'] },
                  { cells: [{ text: 'PATCH', mono: true }, { text: '`/api/wallet/payouts/:id`', mono: true }, 'Manager, Admin', 'Locks payout row; sets `completed` or `rejected` (restoring `credit_balance` atomically on reject).'] },
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/notices`', mono: true }, 'Any authenticated', 'Students receive `target_user_id IS NULL` + own notices; staff receive all notices.'] },
                  { cells: [{ text: 'POST', mono: true }, { text: '`/api/notices`', mono: true }, 'Manager, Admin', 'Publishes global (`target_user_id: null`) or user-targeted notice (`201`).'] },
                  { cells: [{ text: 'DELETE', mono: true }, { text: '`/api/notices/:id`', mono: true }, 'Manager, Admin', 'Hard-deletes a notice (`200` / `404`).'] },
                  { cells: [{ text: 'POST', mono: true }, { text: '`/api/maintenance`', mono: true }, 'Student only', 'Creates `open` ticket for an existing `seat_id` (`issue_description` >= 5 chars, `201`).'] },
                  { cells: [{ text: 'GET', mono: true }, { text: '`/api/maintenance?status=`', mono: true }, 'Manager, Admin', 'Lists requests joined to seat and reporter; optional `open|resolved` filter.'] },
                  { cells: [{ text: 'PATCH', mono: true }, { text: '`/api/maintenance/:id/resolve`', mono: true }, 'Manager, Admin', 'Marks an `open` request as `resolved` (`400` if already resolved).'] },
                ],
              },
            },
          ],
        },
      ],
    },
    {
      id: 'cloud-deployment',
      title: '5. Cloud Deployment & Environment Configuration',
      summary:
        'Production build commands, Render and Vercel environment variables, and Resend free-tier constraints.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'table',
          table: {
            caption: 'Production Host Configuration (Render Singapore + Vercel)',
            headers: ['Platform / Repo', 'Build & Start Commands', 'Environment Variables', 'Classification & Notes'],
            rows: [
              {
                cells: [
                  'Render Web Service (`study-space-backend`, Singapore)',
                  'Build: `npm install && npm run build`\nStart: `npm start`',
                  '`NODE_ENV=production`, `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL=true`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `FRONTEND_URL`, `RESEND_API_KEY`, `EMAIL_FROM`',
                  'Secrets stored in Render Environment. `DB_SSL=true` enables TLS (`rejectUnauthorized: false`). `CORS_ORIGIN` requires explicit origin allowlist in production.',
                ],
              },
              {
                cells: [
                  'Vercel (`study-space-frontend`)',
                  'Build: `next build --webpack`\nStart: `next start`',
                  '`NEXT_PUBLIC_API_URL` (e.g., `https://<api-domain>/api`)',
                  { text: 'Exposed to browser bundle', badge: { label: 'Config (Non-Secret)', tone: 'info' } },
                ],
              },
            ],
          },
        },
        {
          type: 'callout',
          callout: {
            variant: 'warning',
            title: 'Resend Free-Tier & Sender Verification Notes',
            body: 'Resend\'s free tier supports **100 emails/day** and **3,000 emails/month**. If `EMAIL_FROM` is omitted, the backend falls back to `onboarding@resend.dev`, which Resend restricts to delivering **only to your own Resend account signup email** until a custom sending domain is verified via DNS records.',
          },
        },
      ],
    },
  ],
};
