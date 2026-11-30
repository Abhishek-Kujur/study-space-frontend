import type { EngineeringDoc } from './types';

export const hldDoc: EngineeringDoc = {
  id: 'hld',
  title: 'High-Level Architecture Document (HLD)',
  shortTitle: 'HLD',
  subtitle:
    'Decoupled 3-tier system topology, 6 functional subsystems, end-to-end visual application flows, cross-cutting security/concurrency guarantees, and scaling roadmap.',
  version: 'v3.0 (Production)',
  lastUpdated: 'Nov 2026',
  audience: 'Architects, Tech Leads, Engineers',
  metadata: [
    { label: 'Architecture', value: '3-Tier Decoupled REST' },
    { label: 'Regional Co-Location', value: 'Render + DB (Singapore)' },
    { label: 'Concurrency Model', value: 'InnoDB Row Locks (`FOR UPDATE`)' },
    { label: 'Client Transport', value: 'Singleton Axios (`ApiClient`)' },
  ],
  sections: [
    {
      id: 'architecture-topology',
      title: '1. 3-Tier Decoupled Architecture & Cloud Topology',
      summary:
        'Independent Next.js presentation tier, stateless Express API tier, and transactional MySQL 8 persistence tier.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'callout',
          callout: {
            variant: 'info',
            title: 'Official GitHub Repositories',
            body: 'Frontend (Vercel): [study-space-frontend](https://github.com/Abhishek-Kujur/study-space-frontend) · Backend (Render Singapore): [study-space-backend](https://github.com/Abhishek-Kujur/study-space-backend)',
          },
        },
        {
          type: 'diagram',
          diagramId: 'cloud-topology',
        },
        {
          type: 'table',
          table: {
            caption: '4-Layer Software Architecture Responsibilities',
            headers: ['Layer', 'Primary Modules', 'Core Responsibility'],
            rows: [
              {
                cells: [
                  '1. Presentation Layer',
                  '`src/app/*`, `AuthContext.tsx`, `Navbar.tsx`, `Footer.tsx`, `src/lib/shiftHours.ts`',
                  'Nested App Router portals (`/dashboard/*` passes/book/wallet + `/admin/*` 8 operations routes), mobile slide-over drawers, `<DataTable />` mobile card views, dynamic shift hours on `/` & Footer, and RHF native validation.',
                ],
              },
              {
                cells: [
                  '2. API & Middleware Layer',
                  '`src/index.ts`, `src/routes/*.ts`, `src/middleware/auth.ts`, `src/middleware/rateLimiter.ts`',
                  'Native `CORS_ORIGIN` enforcement, `trust proxy` resolution, sliding-window auth rate limiting (`429`), Bearer JWT verification, live DB revocation checks, and role gates.',
                ],
              },
              {
                cells: [
                  '3. Domain Engine Layer',
                  '`src/controllers/*.ts`, `src/utils/bookingSchedule.ts`, `dateHelpers.ts`',
                  'Closure-skipping active-day expansion, cubicle/student collision evaluation, pro-rata closure credits, and wallet payout state transitions.',
                ],
              },
              {
                cells: [
                  '4. Persistence Layer',
                  '`src/db.ts`, `schema.sql`, `src/scripts/migrate.ts`, `seed.ts`',
                  '10-connection `mysql2/promise` pool, optional TLS (`DB_SSL=true`), InnoDB ACID transactions, and idempotent schema migrations.',
                ],
              },
            ],
          },
        },
      ],
    },
    {
      id: 'functional-subsystems',
      title: '2. Six Functional Subsystems',
      summary:
        'Clean domain decomposition across identity, inventory, reservations, financials, floor operations, and communications.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'table',
          table: {
            headers: ['Subsystem', 'Backed Tables', 'Key Capabilities'],
            rows: [
              {
                cells: [
                  '1. Identity & Session Revocation',
                  '`users`, `password_resets`',
                  'Student signup, manager provisioning, bcrypt-12 hashing, live `status`/`deleted_at` JWT revocation, and 15-minute single-use password reset.',
                ],
              },
              {
                cells: [
                  '2. Inventory & Pricing Catalog',
                  '`seats`, `pricing_plans`',
                  'Dynamically scalable cubicles (`1`–`500`, default seeded `C1`–`C20`), natural numeric ordering, operational maintenance toggles, and 7 active INR tiers (`₹180`–`₹3,500`, Weekly Half `₹550`; `08:00 AM – 08:00 PM` Full Day, `08:00 AM – 02:00 PM` 1st Half, `02:00 PM – 08:00 PM` 2nd Half) with admin-editable capacity, prices, and shift hours.',
                ],
              },
              {
                cells: [
                  '3. Scheduling & Booking Engine',
                  '`subscriptions`, `seat_allocations`',
                  'Closure-skipping `1`/`7`/`30` active-day planner, dual-occupancy half-shift sharing, student self-collision gate, and seat switching.',
                ],
              },
              {
                cells: [
                  '4. Wallet Ledger & Closures',
                  '`library_closures`, `wallet_transactions`',
                  'Pro-rata auto-credits (`₹180` full / `₹90` half) on post-booking closures, checkout deduction, and staff-settled Cash/UPI payouts.',
                ],
              },
              {
                cells: [
                  '5. Floor Operations & Maintenance',
                  '`maintenance_requests`, `seat_allocations`',
                  'Live date/shift occupancy inspection, staff mid-subscription reassignment (`reassign`), and student-to-staff ticket resolution.',
                ],
              },
              {
                cells: [
                  '6. Communications & Self-Docs',
                  '`notices`, `/docs` portal',
                  'Global and student-tagged operational notices plus this built-in User Guides and Engineering Documentation portal.',
                ],
              },
            ],
          },
        },
      ],
    },
    {
      id: 'visual-flows',
      title: '3. End-to-End Application & Domain Flow Diagrams',
      summary:
        'Visual walkthroughs of authentication/revocation, student booking/collision rules, and closure/wallet payouts.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'subsection',
          title: 'A. App Routing, Auth & Live Revocation Flow',
          blocks: [
            { type: 'diagram', diagramId: 'app-auth-flow' },
          ],
        },
        {
          type: 'subsection',
          title: 'B. Student Booking, Closure-Skipping & Self-Collision Flow',
          blocks: [
            { type: 'diagram', diagramId: 'booking-flow' },
          ],
        },
        {
          type: 'subsection',
          title: 'C. Unscheduled Closure Auto-Credit & Refund Payout Flow',
          blocks: [
            { type: 'diagram', diagramId: 'closure-wallet-flow' },
          ],
        },
      ],
    },
    {
      id: 'cross-cutting-scaling',
      title: '4. Cross-Cutting Concerns & Scaling Roadmap',
      summary:
        'Security posture, InnoDB concurrency, Singapore regional co-location, and growth tiers.',
      blocks: [
        {
          type: 'list',
          list: {
            title: 'Cross-Cutting Architecture Guarantees',
            items: [
              {
                label: 'Security & Revocation',
                text: 'Every protected route executes a primary-key lookup on `users(id)` so blacklisted or soft-deleted users are blocked instantly; production CORS rejects unlisted origins.',
                badge: { label: 'Shipped', tone: 'shipped' },
              },
              {
                label: 'Concurrency & Consistency',
                text: 'Strict lock ordering and `SELECT ... FOR UPDATE` prevent double-booked seats, double-spent wallet credits, and concurrent token redemptions.',
                badge: { label: 'Shipped', tone: 'shipped' },
              },
              {
                label: 'Latency & Co-Location',
                text: 'Hosting the Express API on Render Singapore alongside a regional Managed MySQL instance keeps per-request live auth lookups and multi-query transactions in low single-digit millisecond RTT.',
                badge: { label: 'Shipped', tone: 'shipped' },
              },
              {
                label: 'Idempotent Migrations & Composite Indexing',
                text: 'Additive `CREATE TABLE IF NOT EXISTS`, `information_schema.COLUMNS`, and `information_schema.STATISTICS` checks enable zero-downtime schema and composite-index verification on deploys.',
                badge: { label: 'Shipped', tone: 'shipped' },
              },
              {
                label: 'Server-Side Pagination & Large-Grid Ergonomics',
                text: 'Paginated user/booking endpoints, async debounced student search (`limit=15`), and dynamic 50-cubicle range pills keep UI rendering fast as facilities grow.',
                badge: { label: 'Shipped', tone: 'shipped' },
              },
            ],
          },
        },
        {
          type: 'table',
          table: {
            caption: 'Infrastructure Scaling Roadmap',
            headers: ['Dimension', 'Current Production Tier', 'Future Commercial Expansion'],
            rows: [
              {
                cells: [
                  'Facility & Seat Scale',
                  'Single branch, dynamic cubicle capacity (`1`–`500`, default `C1`–`C20`) with block filtering.',
                  { text: 'Multi-branch `branches` scoping across independent study locations.', badge: { label: 'Planned', tone: 'planned' } },
                ],
              },
              {
                cells: [
                  'Database & Indexing',
                  '10-connection pool, composite InnoDB scaling indexes (`idx_allocations_date_seat_shift`, `idx_subscriptions_user_dates`, `idx_users_role_deleted_created`), `DB_SSL=true`.',
                  { text: 'Read replica routing for heavy reporting and analytics exports.', badge: { label: 'Proposed Optimization', tone: 'proposed' } },
                ],
              },
              {
                cells: [
                  'Payments & Reminders',
                  'Manual checkout (`completed`) + optional wallet credit; manual renewal.',
                  { text: 'Razorpay/Stripe webhook verification + 5-day expiry email reminders.', badge: { label: 'Planned', tone: 'planned' } },
                ],
              },
              {
                cells: [
                  'Client Session Handling',
                  'Initial `/auth/me` check clears bad tokens; component error toasts on 401/403.',
                  { text: 'Global Axios response interceptor auto-clearing `AuthContext` on mid-session 401/403.', badge: { label: 'Proposed Optimization', tone: 'proposed' } },
                ],
              },
            ],
          },
        },
      ],
    },
  ],
};
