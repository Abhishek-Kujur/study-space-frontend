import type { EngineeringDoc } from './types';

export const brdDoc: EngineeringDoc = {
  id: 'brd',
  title: 'Business Requirements Document (BRD)',
  shortTitle: 'BRD',
  subtitle:
    'Product scope, dynamic cubicle spatial capacity model, RBAC governance, INR pricing tiers, closure-skipping schedule rules, student self-collision policy, and wallet refund operations.',
  version: 'v3.0 (Production)',
  lastUpdated: 'Nov 2026',
  audience: 'Product, Operations, Engineering',
  metadata: [
    { label: 'Facility Capacity', value: 'Dynamic (`C1`–`C500`, Seeded `C1`–`C20`)' },
    { label: 'Operating Hours', value: '08:00 AM – 08:00 PM (1st Half 08–02 · 2nd Half 02–08)' },
    { label: 'Study Model', value: 'BYOM · Spatial Reservation' },
    { label: 'Renewal Policy', value: 'Manual Renewal', badge: { label: 'Shipped', tone: 'shipped' } },
  ],
  sections: [
    {
      id: 'business-model',
      title: '1. Business Model & Scope',
      summary:
        'StudySpace.lib manages dedicated, time-slotted study desk subscriptions rather than book lending.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'prose',
          paragraphs: [
            '**StudySpace.lib** operates a quiet, Bring-Your-Own-Materials (**BYOM**) personal study facility with **standardized individual cubicles** (default seeded `C1`–`C20`, dynamically scalable by an Administrator between `1` and `500` cubicles). Students reserve a physical cubicle for a chosen duration and daily shift window, while library staff manage facility closures, maintenance tickets, student moderation, and wallet payouts.',
            'All subscriptions follow a **manual renewal** policy with zero silent auto-billing. Bookings record `payment_status = \'completed\'` directly on checkout (with optional wallet credit deduction); external card/UPI payment gateway webhooks are not integrated in this release.',
          ],
        },
        {
          type: 'callout',
          callout: {
            variant: 'note',
            title: '5-Day Expiry Renewal Reminder',
            badge: { label: 'Planned', tone: 'planned' },
            body: 'The public landing page mentions an advance notification 5 days before monthly pass expiry. Automated scheduled reminder emails or in-app cron notifications are **Planned** for a future release and are not yet active in the backend.',
          },
        },
      ],
    },
    {
      id: 'rbac-matrix',
      title: '2. Role-Based Access Control (RBAC) & Governance',
      summary:
        'Three distinct user roles with strict backend middleware enforcement and self-action protection.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'table',
          table: {
            headers: ['Capability / Action', 'Student', 'Library Manager', 'Administrator'],
            rows: [
              { cells: ['Self-register account (`status = inactive`)', 'Yes (Public)', 'No', 'No'] },
              { cells: ['Change own password (`POST /api/auth/change-password`)', 'Yes', 'Yes', 'Yes'] },
              { cells: ['Book cubicles & view own subscriptions', 'Yes', 'No (`403`)', 'No (`403`)'] },
              { cells: ['Self-service Change Seat (`change-seat`)', 'Yes (Owner)', 'No (`403`)', 'No (`403`)'] },
              { cells: ['View wallet ledger & request Cash/UPI payout', 'Yes', 'No (`403`)', 'No (`403`)'] },
              { cells: ['Submit cubicle maintenance ticket', 'Yes', 'No (`403`)', 'No (`403`)'] },
              { cells: ['Read cubicle status, closures & relevant notices', 'Yes', 'Yes', 'Yes'] },
              { cells: ['View student directory & subscription history', 'No (`403`)', 'Yes', 'Yes'] },
              { cells: ['Blacklist student accounts', 'No (`403`)', 'Yes', 'Yes'] },
              { cells: ['Un-blacklist student accounts', 'No (`403`)', 'No (`403`)', 'Yes'] },
              { cells: ['Blacklist / un-blacklist staff accounts', 'No (`403`)', 'No (`403`)', 'Yes'] },
              { cells: ['Soft-delete student or staff accounts (`deleted_at`)', 'No (`403`)', 'No (`403`)', 'Yes'] },
              { cells: ['Create Library Manager accounts', 'No (`403`)', 'No (`403`)', 'Yes'] },
              { cells: ['Schedule library closures (triggers auto-credits)', 'No (`403`)', 'Yes', 'Yes'] },
              { cells: ['Approve (`completed`) or Reject (`rejected`) payouts', 'No (`403`)', 'Yes', 'Yes'] },
              { cells: ['Toggle seat `is_operational` & reassign bookings', 'No (`403`)', 'Yes', 'Yes'] },
              { cells: ['Manage dynamic cubicle capacity (`1`–`500`)', 'No (`403`)', 'No (`403`)', 'Yes'] },
              { cells: ['Publish / delete global or student-tagged notices', 'No (`403`)', 'Yes', 'Yes'] },
              { cells: ['Resolve open maintenance requests', 'No (`403`)', 'Yes', 'Yes'] },
              { cells: ['Edit pricing plan rates & shift start/end times', 'No (`403`)', 'No (`403`)', 'Yes'] },
            ],
          },
        },
        {
          type: 'list',
          list: {
            title: 'Mandatory Governance Rules',
            items: [
              {
                label: 'Staff Booking Prohibition',
                text: 'Library Managers and Administrators are blocked (`403 Forbidden`) from booking student cubicles or holding wallet redemptions to prevent inventory hoarding.',
              },
              {
                label: 'Self-Action Guards',
                text: 'Staff cannot blacklist, un-blacklist, change status on, or soft-delete their own account (`400 Bad Request`).',
              },
              {
                label: 'Live Access Revocation',
                text: 'Blacklisting or soft-deleting an account takes effect immediately on the next API request (`403`), even if an existing 7-day JWT has not expired.',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'tiers-pricing',
      title: '3. Subscription Tiers, INR Pricing & Shift Sharing',
      summary:
        'Seven seeded pricing plans across Daily, Weekly, and Monthly tiers with dual-occupancy half-shift sharing.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'table',
          table: {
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
            caption:
              'Daily duration is restricted to Full Day only. Standard hours are 08:00 AM – 08:00 PM (Full Day), 08:00 AM – 02:00 PM (First Half), and 02:00 PM – 08:00 PM (Second Half). Administrators can update active plan prices and shift start/end times in `/admin/pricing`; the public site, footer, and `/dashboard/book` read authoritative `pricing_plans` rows.',
          },
        },
        {
          type: 'callout',
          callout: {
            variant: 'info',
            title: 'Dual-Occupancy Half-Shift Sharing',
            body: 'On any open calendar date, a single cubicle (`C1`–`C20`) can be shared by **two different students**—one holding `first_half` (`08:00 AM – 02:00 PM`) and one holding `second_half` (`02:00 PM – 08:00 PM`). A `full` day allocation (`08:00 AM – 08:00 PM`) blocks both half-shifts on that cubicle and date.',
          },
        },
      ],
    },
    {
      id: 'closure-skipping-collision',
      title: '4. Closure-Skipping Schedule & Student Self-Collision Rules',
      summary:
        'Scheduled closures extend pass end dates automatically so students never lose paid study days at checkout, while per-date shift rules prevent accidental double-booking.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'prose',
          paragraphs: [
            '**Closure-Skipping Schedule:** When selecting a start date, scheduled library closures appear in **red with a strikethrough** and cannot be picked as a start date (`409 Conflict` if submitted). Starting from an open `start_date`, both the dashboard preview and `POST /api/bookings` count forward until `1` (Daily), `7` (Weekly), or `30` (Monthly) **open** study days are collected, skipping every date in `library_closures`.',
            '**Concrete Example:** A **Weekly** pass starting on an open **Monday** when **Tuesday** and **Wednesday** are scheduled closures spans **9 calendar days** (ending the **following Tuesday**) to deliver **7 active study days** and creates exactly **7** `seat_allocations` rows.',
          ],
        },
        {
          type: 'table',
          table: {
            caption: 'Student Self-Collision Decision Matrix (Evaluated Against Confirmed Active & Upcoming Passes)',
            headers: ['Existing Coverage on Overlap Date(s)', 'Incoming Request', 'System Outcome', 'UI & API Behavior'],
            rows: [
              {
                highlight: 'danger',
                cells: [
                  'Full Day pass OR both `first_half` + `second_half`',
                  'Any shift (`Daily`, `Weekly`, `Monthly`)',
                  { text: 'Hard Conflict (`409`)', badge: { label: 'Red Block', tone: 'warning' } },
                  'Disables Confirm & Reserve Seat; names conflicting cubicle, shift, and `MMM d, yyyy` dates.',
                ],
              },
              {
                highlight: 'danger',
                cells: [
                  '`first_half` (or `second_half`) only',
                  'Same half (`first_half` or `second_half`)',
                  { text: 'Hard Conflict (`409`)', badge: { label: 'Red Block', tone: 'warning' } },
                  'Disables submit; instructs student to pick complementary half or non-overlapping dates.',
                ],
              },
              {
                highlight: 'danger',
                cells: [
                  'Any existing active/upcoming pass',
                  'Weekly or Monthly **Full Day**',
                  { text: 'Hard Conflict (`409`)', badge: { label: 'Red Block', tone: 'warning' } },
                  'Disables submit; prevents multi-day double-payment for overlapping Full Day passes.',
                ],
              },
              {
                highlight: 'warning',
                cells: [
                  'Single paid half-shift (`first_half` or `second_half`)',
                  '**Daily — Full Day**',
                  { text: 'Allowed with Warning', badge: { label: 'Amber Warning', tone: 'planned' } },
                  'Displays amber extra-cost warning naming existing cubicle/shift; submit stays enabled at student discretion (no day-count cap).',
                ],
              },
              {
                highlight: 'success',
                cells: [
                  'Single half-shift OR no overlap on dates',
                  'Complementary half OR free dates',
                  { text: 'Proceed Directly', badge: { label: 'Allowed', tone: 'shipped' } },
                  'No conflict or warning banner; proceeds directly to seat lock & checkout.',
                ],
              },
            ],
          },
        },
        {
          type: 'diagram',
          diagramId: 'booking-flow',
        },
      ],
    },
    {
      id: 'closures-wallet',
      title: '5. Unscheduled Closures, Auto-Credits & Cash/UPI Payouts',
      summary:
        'Automatic pro-rata wallet compensation when staff close the library after bookings have already been confirmed.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'prose',
          paragraphs: [
            'If library staff record a closure date **after** students have already booked allocations on that date (`POST /api/closures`), an atomic database transaction deletes the affected `seat_allocations` rows and credits each affected student\'s `users.credit_balance` based on the current **Daily — Full Day** rate (`₹180`):',
          ],
        },
        {
          type: 'list',
          list: {
            items: [
              {
                label: 'Full Day Allocation Removed',
                text: 'Credits **100%** of the Daily Full-Day base rate (`₹180`) with ledger type `closure_credit`.',
              },
              {
                label: 'Half Day Allocation Removed',
                text: 'Credits **50%** of the Daily Full-Day base rate (`₹90`) with ledger type `closure_credit`.',
              },
              {
                label: 'Checkout Credit Offset',
                text: 'Students can toggle **Use Wallet Credit** at checkout (`use_wallet_credit: true`) to deduct `min(plan.price, credit_balance)` (`booking_deduction`).',
              },
              {
                label: 'Cash / UPI Refund Payout',
                text: 'Students may click **Request Refund / Cash Out** (`POST /api/wallet/redeem`) to move credit into a `pending_payout` queue. Staff settle externally and click **Mark Paid** (`completed`), or click **Reject** (`rejected`) to atomically return the funds to `credit_balance`.',
              },
            ],
          },
        },
        {
          type: 'diagram',
          diagramId: 'closure-wallet-flow',
        },
      ],
    },
    {
      id: 'floor-operations',
      title: '6. Floor Operations & Account Security Workflows',
      summary:
        'Day-to-day cubicle switching, maintenance reporting, targeted notices, and self-service password management.',
      badge: { label: 'Shipped', tone: 'shipped' },
      blocks: [
        {
          type: 'list',
          list: {
            items: [
              {
                label: 'Student Self-Service Seat Change',
                text: 'From any Current Active or Upcoming pass, students can open **Change Seat** (`POST /api/bookings/:id/change-seat`) to move all remaining `allocation_date >= CURDATE()` slots to another operational, conflict-free cubicle.',
              },
              {
                label: 'Staff Mid-Subscription Reassignment',
                text: 'Managers and Admins can reassign any active subscription\'s remaining future dates (`POST /api/bookings/:id/reassign`) when a cubicle needs maintenance or goes offline.',
              },
              {
                label: 'Maintenance Tickets',
                text: 'Students report desk issues from an active pass (`POST /api/maintenance`); staff review open tickets and click **Mark resolved** (`PATCH /api/maintenance/:id/resolve`).',
              },
              {
                label: 'Global & Targeted Notices',
                text: 'Staff publish library-wide announcements (`target_user_id = null`) or student-specific messages (`POST /api/notices`), visible in the student\'s Library Notices feed.',
              },
              {
                label: 'Global Password Change & 15-Min Recovery',
                text: 'Authenticated users of all roles can change their password via the navbar **Change password** modal (`POST /api/auth/change-password`). Locked-out users use `/forgot-password` to receive a single-use **15-minute** reset link.',
              },
            ],
          },
        },
      ],
    },
  ],
};
