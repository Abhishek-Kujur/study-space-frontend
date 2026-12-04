# Library Management System — Frontend Specifications (`frontend-specs.md`)

## 1. Frontend Overview & Tech Stack
Client-side web application (`study-space-frontend`) for a personal study library with dynamically scalable cubicles (default seeded `C1`–`C20`, admin-adjustable up to `500`) built with Next.js App Router and strict zero-bloat dependency boundaries.

- **Framework & Language:** Next.js (App Router, TypeScript).
- **Repositories:**
  - **Frontend Repository:** [study-space-frontend](https://github.com/Abhishek-Kujur/study-space-frontend) (`https://github.com/Abhishek-Kujur/study-space-frontend`)
  - **Backend Repository:** [study-space-backend](https://github.com/Abhishek-Kujur/study-space-backend) (`https://github.com/Abhishek-Kujur/study-space-backend`)
- **Styling, Diagrams & UI Components:** Tailwind CSS v4 (`@tailwindcss/postcss`, `@plugin "tailwindcss-animate";`), Shadcn UI (Preset `b6a2WHJ20`), Geist & Geist Mono typography, `next-themes` (Light/Dark/System theme switching), and custom Light/Dark SVG diagrams (`Diagrams.tsx` & `SequenceDiagrams.tsx`).
- **Forms, HTTP & Notifications:** `react-hook-form` (native validation rules only), `axios` (singleton `ApiClient` class with automatic `Bearer` token interceptor), `react-hot-toast`.
- **Strict Dependency Constraints:**
  - **NO** Zod (`zod` or `@hookform/resolvers`).
  - **NO** unrequested third-party state, ORM, diagramming, or validation libraries.
  - Preserve `@plugin "tailwindcss-animate";` inside `src/app/globals.css`.
  - All API requests must route through the `ApiClient` singleton (`src/lib/api.ts`) using `process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'`.

---

## 2. Routing, Global Shell & Role Guards

### Global Layout (`src/app/layout.tsx`)
- Configured with `min-h-screen flex flex-col` and `suppressHydrationWarning` on `<html>` for `next-themes`.
- **Persistent Header (`Navbar.tsx`):**
  - Brand logo linking to `/`.
  - Desktop (`hidden md:flex`) role-aware links: **Book / Dashboard** (`/dashboard/passes`) for `student`; **Operations Portal** (`/admin/students`) for `manager` and `admin`; **Documentation** (`/docs`) for all users, plus theme toggle (`next-themes`), global **Change Password** modal trigger (`ChangePasswordModal.tsx`), user badge, and Login/Register or Logout.
  - Mobile (`md:hidden`) hamburger drawer with full-width (`min-h-10`) role-aware navigation links, theme toggle, Change Password modal, user badge, and Logout/Auth actions so narrow phone screens (`360px`–`430px`) never wrap or overflow.
- **Persistent Footer (`Footer.tsx`):** Dynamically fetches live shift hours from `GET /api/pricing-plans` via `src/lib/shiftHours.ts` (clean fallback defaults: Full Day `08:00 AM – 08:00 PM`, 1st Half `08:00 AM – 02:00 PM`, 2nd Half `02:00 PM – 08:00 PM`) and quick navigation links.

### Role-Based Route Protection
- **`/dashboard/*` (Student Workspace):** Shared `dashboard/layout.tsx` enforces `student` access and redirects `admin`/`manager` accounts to `/admin/students` (`/dashboard` redirects to `/dashboard/passes`).
- **`/admin/*` (Staff & Admin Portal):** Shared `admin/layout.tsx` enforces `manager`/`admin` access and redirects `student` and unauthenticated users to `/dashboard/passes` or `/login` (`/admin` redirects to `/admin/students`). Admin-only routes (`/admin/staff`, `/admin/pricing`) redirect `manager` users to `/admin/students`.
- **Session Revocation Handling:** `ApiClient` attaches Bearer tokens on every request; `AuthContext` clears invalid/revoked credentials cleanly on verification failure.

---

## 3. Page & Feature Specifications

### A. Public Landing Page (`/`) & Built-In Documentation (`/docs`)
- **Home Page (`src/app/page.tsx`):** Fetches live tier pricing and shift hours from `GET /api/pricing-plans` via `src/lib/shiftHours.ts` (falling back cleanly to Full Day `08:00 AM – 08:00 PM`, 1st Half `08:00 AM – 02:00 PM`, 2nd Half `02:00 PM – 08:00 PM`), zero horizontal overflow on mobile (`375px`), CTAs, and a prominent **"System Architecture & Documentation"** card linking directly to `/docs` alongside a **GitHub Repo** sub-section linking to both the frontend (`study-space-frontend`) and backend (`study-space-backend`) GitHub repositories.
- **Documentation Portal (`src/app/docs/page.tsx`):**
  - Modular documentation architecture under `src/app/docs/` (`components/EngineeringDocRenderer.tsx`, `components/Diagrams.tsx`, `components/SequenceDiagrams.tsx`, `data/types.ts`, `data/brd.ts`, `data/trd.ts`, `data/hld.ts`, `data/lld.ts`, `data/testing.ts`, `data/promptsHistory.ts`).
  - **User Guides (Default View):** Non-technical guides divided into **General & Account Access**, **Student Guide**, **Library Manager Guide**, and **Administrator Guide** (covering 15-minute email password recovery, separate Duration & Daily Time Shift controls, closure-skipping end dates, red closed calendar dates, and student self-collision / Daily Full-Day amber warning behavior).
  - **Engineering Docs:** Keyboard-accessible 6-tab portal (**Business Requirements (BRD)**, **Technical Requirements (TRD)**, **High-Level Architecture (HLD)**, **Low-Level Architecture (LLD)**, **Testing & QA**, and **Context & Prompts History**) with sticky **"On This Page"** section navigation and 10 custom Light/Dark SVG diagrams (`er-schema`, `app-auth-flow`, `booking-flow`, `closure-wallet-flow`, `cloud-topology`, `lock-order`, `seq-booking-lock`, `seq-seat-change`, `seq-closure-refund`, `seq-password-reset`).

### B. Authentication & Account Security
- **Pages:** `/login`, `/register`, `/forgot-password`, `/reset-password` (wrapped in `<Suspense>` for `useSearchParams()` static build safety).
- **Forms:** Built with `react-hook-form` native rules (`required`, `minLength`, `pattern`, confirm-password matching) + Shadcn `<Form>` components.
- **Global Change Password Modal (`ChangePasswordModal.tsx`):** Accessible from `Navbar.tsx` for all authenticated roles (portaled safely above the sticky navbar); validates `currentPassword`, `newPassword` (different from current, min 8 chars), and confirmation before calling `POST /api/auth/change-password`.

### C. Student Workspace (`/dashboard/*`)
Shared `src/app/(dashboard)/dashboard/layout.tsx` (`StudentPortalContext`) enforces the `student` role guard, renders clean desktop sidebar & mobile navigation tabs, displays a persistent dismissible/pinned **Notices Banner** at the top (so urgent closure or personal notices are never missed), and provides a quick **"Report Issue"** modal button (`POST /api/maintenance`). `/dashboard` redirects to `/dashboard/passes`.

#### 1. My Passes & Subscriptions (`/dashboard/passes`)
- Separates passes into **Current Active Subscription** (`start_date <= today && end_date >= today`), **Upcoming Subscriptions** (`start_date > today`, sorted chronologically), and **Subscription History** rendered via `<DataTable />` with responsive `renderMobileCard` cards below `md`.
- Provides a mobile-scrollable self-service **Change Seat** modal (`POST /api/bookings/:id/change-seat`) on active and upcoming passes to switch to another available operational cubicle for remaining days.

#### 2. Book a Cubicle (`/dashboard/book`)
1. **Duration & Daily Time Shift Selection:**
   - Choose **Duration** (`Daily`, `Weekly`, or `Monthly`), then choose a card under **Daily Time Shift** (`1st Half`, `2nd Half`, or `Full Day`).
   - Each shift card dynamically formats `start_time` – `end_time` via `formatShiftRange` and INR price returned by `GET /api/pricing-plans` (seeded defaults: Daily Full Day `₹180` `08:00 AM – 08:00 PM`; Weekly First Half `₹550` `08:00 AM – 02:00 PM`, Weekly Second Half `₹550` `02:00 PM – 08:00 PM`, Weekly Full Day `₹1,050` `08:00 AM – 08:00 PM`; Monthly First Half `₹1,800` `08:00 AM – 02:00 PM`, Monthly Second Half `₹1,800` `02:00 PM – 08:00 PM`, Monthly Full Day `₹3,500` `08:00 AM – 08:00 PM`).
   - The chosen duration and shift map directly to one active `pricing_plan_id`. Selecting **Daily** automatically selects **Full Day** and disables both half-day shift cards.
2. **Start Date & Closure Indicators:**
   - Choose a **Start Date** via the calendar picker. Past dates and scheduled library closures (`GET /api/closures`) are disabled.
   - Scheduled closures appear in **red with a strikethrough**, accompanied by the calendar legend **Red = Library Closed**.
3. **Read-Only Auto-Calculated End Date & Unified Date Styling:**
   - Review the read-only **End Date** (`Daily = 1`, `Weekly = 7`, `Monthly = 30` active open study days, skipping scheduled closures and explaining added days when extended).
   - Both **Start Date** and **End Date** share matching `rounded-lg h-10` styling and `MMM d, yyyy` formatting.
4. **Horizontal Step 1 + `8 / 4` Split Booking Layout & Client-Side Filtering (`src/app/(dashboard)/dashboard/book/page.tsx`):**
   - Inside the `max-w-7xl` dashboard shell (`min-w-0 flex-1`), structures the form as `grid-cols-1 lg:grid-cols-12 gap-6 items-start`:
     - **Row 1 (`lg:col-span-12`) — Horizontal `1. Choose Plan & Timing`:** Displays `Duration`, `Daily Time Shift`, and side-by-side `Start Date` / `End Date` across 3 desktop columns (`md:grid-cols-3`), followed by a horizontal footer bar with **Use Wallet Credit** on the left and selected tier badge + **Total Subscription Fee** on the right.
     - **Row 2, Left (`lg:col-span-8`) — `2. Select an Available Cubicle`:** Renders tactile cubicle cards (`grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3`, `min-h-[88px]`) inside a bounded tall scroll viewport (`max-h-[440px] lg:max-h-[500px]`), paired with an instant client-side `useMemo` toolbar (**Status Filter Pills** `All`/`Available`/`Booked`/`Offline`, **Sort Selector** `Cubicle ID Asc/Desc` & `Available First`, **Quick Search** + **Reset Filters**, and 50-cubicle block range pills above `30` cubicles).
     - **Row 2, Right (`lg:col-span-4 lg:sticky lg:top-20`) — Sticky `Booking Summary`:** Displays `Selected Cubicle`, `Duration`, `Time Shift`, `Dates`, `Base Fee`, `Wallet Deduction`, `Payable Total`, self-collision conflict/amber notices, and full-width **Confirm & Reserve Seat** submit CTA.
   - **Mobile (`< lg`):** Stacks cleanly in order (`1. Choose Plan & Timing` → `2. Select an Available Cubicle` → `Booking Summary`) with zero horizontal overflow.
   - Immediately upon `POST /api/bookings` success, `selectedSeatId` resets to `null` and post-booking self-conflict alerts stay suppressed until the student selects new options.

#### 3. Wallet & Refunds (`/dashboard/wallet`)
- Displays `credit_balance`, **Request Refund / Cash Out** (`POST /api/wallet/redeem`), and a sortable/paginated `<DataTable />` wallet ledger (`GET /api/wallet/my`) with `renderMobileCard` stacked cards below `md`.

### D. Staff & Admin Operations Portal (`/admin/*`)
Shared `src/app/(dashboard)/admin/layout.tsx` (`AdminPortalContext`) enforces `manager`/`admin` role guards, renders a sticky desktop sidebar + mobile slide-over drawer (`lg:hidden`) with live count badges for open **Maintenance Requests** and pending **Refund Payouts**, and restricts **Only One Section Per Route** (`/admin` redirects to `/admin/students`). Every `<DataTable />` (`src/components/ui/data-table.tsx`) renders full sticky-header tables on `hidden md:block` alongside `renderMobileCard` stacked cards on `md:hidden`:
1. **`/admin/students` (`manager` & `admin`):** Paginated Students Directory (`GET /api/users?role=student&page=...&limit=...&search=...&status=...`) with `300ms` debounced search, status filter, `StudentDetailsModal` (`GET /api/users/:id/history`), Blacklist (`manager`/`admin`), Un-blacklist (`admin` only), and Soft-Delete (`admin` only).
2. **`/admin/staff` (`admin` only; redirects `manager`):** Staff Directory table/mobile cards (`GET /api/users?role=staff`) + **Create Manager** RHF form (`POST /api/auth/register-manager`) with self-action hiding.
3. **`/admin/cubicles` (`manager` & `admin`):**
   - **Manage Cubicle Capacity (`admin` only):** Numeric target input (`1`–`500`), `-10`/`-1`/`+1`/`+10` quick controls, and **Update Capacity** (`POST /api/seats/capacity`) with scale-down warning.
   - **Cubicles & Operations (`GET /api/seats?date=...&shift=all`):** Two-row toolbar (Date, Search, Sort, `Compact Grid` / `Table View` toggle; 50-cubicle block pills `> 30`, live-count **Availability Status** and **Open Shift** pills), `Set Online` / `Set Offline` toggles, and **Reassign a subscription** (`POST /api/bookings/:id/reassign`).
4. **`/admin/maintenance` (`manager` & `admin`):** Dedicated Maintenance Requests queue (`GET /api/maintenance`, `PATCH /api/maintenance/:id/resolve`) with status filter pills and live sidebar badge sync.
5. **`/admin/closures` (`manager` & `admin`):** Dedicated Library Closures scheduler (`POST /api/closures`) with auto-credit callout + Closure Calendar table/cards (`GET /api/closures`).
6. **`/admin/payouts` (`manager` & `admin`):** Dedicated Refund Payouts queue (`GET /api/wallet/payouts`) with **Mark Paid** / **Reject** (`PATCH /api/wallet/payouts/:id`) and live sidebar badge sync.
7. **`/admin/notices` (`manager` & `admin`):** Dedicated Notices Publisher (`POST /api/notices` with async debounced student search `limit=15`) + bounded-scroll notices feed with delete (`DELETE /api/notices/:id`).
8. **`/admin/pricing` (`admin` only; redirects `manager`):** Dedicated Pricing Plans & Shift Timings inline editor (`PATCH /api/pricing-plans/:id`) across desktop table rows and mobile stacked cards.

---

## 4. Consumed Backend API Contracts (Quick Reference)
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `POST /api/auth/change-password`, `POST /api/auth/register-manager`
- **Users:** `GET /api/users?role=student|staff&page=&limit=&search=&status=`, `GET /api/users/:id/history`, `PATCH /api/users/:id/status`, `DELETE /api/users/:id`
- **Seats & Plans:** `GET /api/seats`, `GET /api/seats/availability`, `POST /api/seats/capacity`, `PATCH /api/seats/:id/operational`, `GET /api/pricing-plans`, `PATCH /api/pricing-plans/:id`
- **Bookings:** `POST /api/bookings`, `GET /api/bookings/my`, `GET /api/bookings?page=&limit=&search=`, `POST /api/bookings/:id/change-seat`, `POST /api/bookings/:id/reassign`
- **Closures & Wallet:** `GET /api/closures`, `POST /api/closures`, `GET /api/wallet/my`, `POST /api/wallet/redeem`, `GET /api/wallet/payouts`, `PATCH /api/wallet/payouts/:id`
- **Notices & Maintenance:** `GET /api/notices`, `POST /api/notices`, `DELETE /api/notices/:id`, `POST /api/maintenance`, `GET /api/maintenance`, `PATCH /api/maintenance/:id/resolve`