# Library Management System — Frontend Specifications (`frontend-specs.md`)

## 1. Frontend Overview & Tech Stack
Client-side web application (`study-space-frontend`) for a 20-cubicle (`C1`–`C20`) personal study library built with Next.js App Router and strict zero-bloat dependency boundaries.

- **Framework & Language:** Next.js (App Router, TypeScript).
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
  - Role-aware links: **Dashboard** (`/dashboard`) for `student` only; **Operations Portal** (`/admin`) for `manager` and `admin` only; **Documentation** (`/docs`) visible to all users.
  - Theme toggle (`next-themes` Light/Dark/System), global **Change Password** modal trigger (`ChangePasswordModal.tsx`) for authenticated users, and Login/Register or User Badge + Logout button.
- **Persistent Footer (`Footer.tsx`):** Pinned to bottom with operating hours and quick links.

### Role-Based Route Protection
- **`/dashboard` (Student Workspace):** Automatically redirects `admin` and `manager` accounts to `/admin`.
- **`/admin` (Staff & Admin Portal):** Automatically redirects `student` and unauthenticated users to `/dashboard` or `/login`.
- **Session Revocation Handling:** `ApiClient` intercepts `401 Unauthorized` and `403` responses (e.g., if a user is blacklisted or soft-deleted mid-session), clears stored credentials, and redirects to `/login`.

---

## 3. Page & Feature Specifications

### A. Public Landing Page (`/`) & Built-In Documentation (`/docs`)
- **Home Page (`src/app/page.tsx`):** Features study library overview, pricing plans, CTAs, and a prominent **"System Architecture & Documentation"** card linking directly to `/docs`.
- **Documentation Portal (`src/app/docs/page.tsx`):**
  - Modular documentation architecture under `src/app/docs/` (`components/EngineeringDocRenderer.tsx`, `components/Diagrams.tsx`, `components/SequenceDiagrams.tsx`, `data/types.ts`, `data/brd.ts`, `data/trd.ts`, `data/hld.ts`, `data/lld.ts`, `data/promptsHistory.ts`).
  - **User Guides (Default View):** Non-technical guides divided into **General & Account Access**, **Student Guide**, **Library Manager Guide**, and **Administrator Guide** (covering 15-minute email password recovery, separate Duration & Daily Time Shift controls, closure-skipping end dates, red closed calendar dates, and student self-collision / Daily Full-Day amber warning behavior).
  - **Engineering Docs:** Keyboard-accessible 5-tab portal (**Business Requirements (BRD)**, **Technical Requirements (TRD)**, **High-Level Architecture (HLD)**, **Low-Level Architecture (LLD)**, and **Context & Prompts History**) with sticky **"On This Page"** section navigation and 10 custom Light/Dark SVG diagrams (`er-schema`, `app-auth-flow`, `booking-flow`, `closure-wallet-flow`, `cloud-topology`, `lock-order`, `seq-booking-lock`, `seq-seat-change`, `seq-closure-refund`, `seq-password-reset`).

### B. Authentication & Account Security
- **Pages:** `/login`, `/register`, `/forgot-password`, `/reset-password` (wrapped in `<Suspense>` for `useSearchParams()` static build safety).
- **Forms:** Built with `react-hook-form` native rules (`required`, `minLength`, `pattern`, confirm-password matching) + Shadcn `<Form>` components.
- **Global Change Password Modal (`ChangePasswordModal.tsx`):** Accessible from `Navbar.tsx` for all authenticated roles (portaled safely above the sticky navbar); validates `currentPassword`, `newPassword` (different from current, min 8 chars), and confirmation before calling `POST /api/auth/change-password`.

### C. Student Workspace (`/dashboard`)

#### Subscriptions & Self-Service Management
- Separates passes into **Current Active Subscription** (strictly matching `start_date <= today && end_date >= today`), **Upcoming Subscriptions** (`start_date > today`, sorted chronologically), and **Subscription History**.
- Provides a self-service **Change Seat** modal (`POST /api/bookings/:id/change-seat`) on active and upcoming passes to switch to another available operational cubicle for remaining days.

#### Student Booking Interface (`C1`–`C20`)
1. **Duration & Daily Time Shift Selection:**
   - Choose **Duration** (`Daily`, `Weekly`, or `Monthly`), then choose a card under **Daily Time Shift** (`1st Half`, `2nd Half`, or `Full Day`).
   - Each shift card dynamically displays the actual shift hours (`start_time` – `end_time`) and INR price returned by `GET /api/pricing-plans` (seeded defaults: Daily Full Day `₹180` `08:00 AM – 08:00 PM`; Weekly First Half `₹550` `08:00 AM – 02:00 PM`, Weekly Second Half `₹550` `02:00 PM – 10:00 PM`, Weekly Full Day `₹1,050` `08:00 AM – 08:00 PM`; Monthly First Half `₹1,800` `08:00 AM – 02:00 PM`, Monthly Second Half `₹1,800` `02:00 PM – 08:00 PM`, Monthly Full Day `₹3,500` `08:00 AM – 08:00 PM`).
   - The chosen duration and shift map directly to one active `pricing_plan_id`. Selecting **Daily** automatically selects **Full Day** and disables both half-day shift cards.
2. **Start Date & Closure Indicators:**
   - Choose a **Start Date** via the calendar picker. Past dates and scheduled library closures (`GET /api/closures`) are disabled.
   - Scheduled closures appear in **red with a strikethrough**, accompanied by the calendar legend **Red = Library Closed**.
3. **Read-Only Auto-Calculated End Date & Unified Date Styling:**
   - Review the read-only **End Date**. **Daily** provides `1` active study day, **Weekly** provides `7`, and **Monthly** provides `30`.
   - The preview counts open dates forward from the start date, automatically skipping scheduled closures, and displays a helper note explaining how many calendar days were added.
   - *Example:* A Weekly pass starting on an open Monday with Tuesday and Wednesday closed ends on the following Tuesday (7 active study days).
   - Both **Start Date** and **End Date** share matching rounded container styling, height, padding, calendar icons, and compact short-month formatting (`MMM d, yyyy`, e.g., `Nov 21, 2026`).
4. **Cubicle Grid & Checkout:**
   - Visual cubicle grid (`C1`–`C20`) distinguishes Available, Occupied, and Offline (`is_operational === false`) cubicles and updates immediately upon booking without a full page refresh.
   - The dashboard requests `GET /api/seats/availability` with `start_date` and `pricing_plan_id`, displays the API's calculated end date, and submits the start date, selected plan, seat, and shift at checkout while the server enforces the final booking end date.

#### Existing Passes in Booking Summary (Self-Collision & Overlap Warning)
- The dashboard compares the selected open study dates against the student's confirmed active and upcoming allocation dates across all cubicles:
  - **Red Conflict Block (Disables Confirm & Reserve Seat):** Triggered if any selected date already has **Full Day** coverage (either one Full Day pass or two complementary halves), a **duplicate half-shift**, or an overlap with a **Weekly or Monthly Full Day** request. Names the conflicting cubicle, shift, and `MMM d, yyyy` date range.
  - **Amber Extra-Cost Warning (Submit Remains Enabled):** If a **Daily — Full Day** pass overlaps a single paid half-shift, an amber extra-cost warning appears above **Confirm & Reserve Seat** identifying the existing cubicle, shift, and date range. The student can still proceed to book an available cubicle at their own discretion (no day-count cap).
  - **Allowed Without Warning:** Complementary half-shifts (`first_half` + `second_half`) and non-overlapping dates proceed normally.

#### Wallet, Refunds, Notices & Maintenance
- Displays `credit_balance` and full transaction ledger (`GET /api/wallet/my`), supports optional **Use Wallet Credit** deduction at checkout (`use_wallet_credit: true`), and provides a **Request Refund** action (`POST /api/wallet/redeem`).
- Displays global and personal notices (`GET /api/notices`) and a **Report Cubicle Issue** modal (`POST /api/maintenance`).

### D. Staff & Admin Operations Portal (`/admin`)
Enforces conditional UI rendering based on `user.role` (`manager` vs. `admin`):
1. **Directory Tab:**
   - **Students Table (`GET /api/users?role=student`):** Clicking a student opens a **Student Details Modal** (`GET /api/users/:id/history`) showing registration date, wallet balance, and subscription history. Both `manager` and `admin` see **Blacklist** (`PATCH /api/users/:id/status`); **only `admin`** sees **Un-blacklist** and **Delete Account** (`DELETE /api/users/:id`).
   - **Staff Table (`admin` only, `GET /api/users?role=staff`):** Includes **Create Manager** RHF form (`POST /api/auth/register-manager`), **Blacklist / Un-blacklist**, and **Delete** controls (hiding self-actions on the logged-in admin's own row).
2. **Closures & Payouts Tab (`manager` & `admin`):**
   - Scheduler form (`POST /api/closures`) with auto-credit notice + closures table (`GET /api/closures`).
   - Pending Refund Payouts queue (`GET /api/wallet/payouts`) with **Mark Paid** (`completed`) and **Reject** (`rejected`) actions (`PATCH /api/wallet/payouts/:id`).
3. **Cubicles & Maintenance Tab (`manager` & `admin`):**
   - Date, Shift, Search, and Sort controls inspecting cubicle occupancy (`GET /api/seats?date=...&shift=...`), `is_operational` toggles (`PATCH /api/seats/:id/operational`), **Mid-Subscription Seat Reassignment** (`POST /api/bookings/:id/reassign`), and Maintenance Request queue (`GET /api/maintenance`, `PATCH /api/maintenance/:id/resolve`).
4. **Notices Tab (`manager` & `admin`):** Form to publish global (`target_user_id: null`) or student-tagged notices (`POST /api/notices`) and delete existing notices (`DELETE /api/notices/:id`).
5. **Pricing & Shifts Tab (`admin` only):** Inline editor for plan `price`, `start_time`, and `end_time` (`GET /api/pricing-plans`, `PATCH /api/pricing-plans/:id`).

---

## 4. Consumed Backend API Contracts (Quick Reference)
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `POST /api/auth/change-password`, `POST /api/auth/register-manager`
- **Users:** `GET /api/users?role=student|staff`, `GET /api/users/:id/history`, `PATCH /api/users/:id/status`, `DELETE /api/users/:id`
- **Seats & Plans:** `GET /api/seats`, `GET /api/seats/availability`, `PATCH /api/seats/:id/operational`, `GET /api/pricing-plans`, `PATCH /api/pricing-plans/:id`
- **Bookings:** `POST /api/bookings`, `GET /api/bookings/my`, `GET /api/bookings`, `POST /api/bookings/:id/change-seat`, `POST /api/bookings/:id/reassign`
- **Closures & Wallet:** `GET /api/closures`, `POST /api/closures`, `GET /api/wallet/my`, `POST /api/wallet/redeem`, `GET /api/wallet/payouts`, `PATCH /api/wallet/payouts/:id`
- **Notices & Maintenance:** `GET /api/notices`, `POST /api/notices`, `DELETE /api/notices/:id`, `POST /api/maintenance`, `GET /api/maintenance`, `PATCH /api/maintenance/:id/resolve`