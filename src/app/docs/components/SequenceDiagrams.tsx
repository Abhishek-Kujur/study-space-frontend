'use client';

import React from 'react';
import { DiagramFrame } from './Diagrams';

type ActorTone = 'indigo' | 'blue' | 'emerald' | 'amber' | 'slate';

const actorToneStyles: Record<ActorTone, { box: string; text: string }> = {
  indigo: {
    box: 'fill-indigo-500/12 stroke-indigo-500/50 dark:fill-indigo-500/20 dark:stroke-indigo-400/50',
    text: 'fill-indigo-800 dark:fill-indigo-200',
  },
  blue: {
    box: 'fill-sky-500/12 stroke-sky-500/50 dark:fill-sky-500/20 dark:stroke-sky-400/50',
    text: 'fill-sky-800 dark:fill-sky-200',
  },
  emerald: {
    box: 'fill-emerald-500/12 stroke-emerald-500/50 dark:fill-emerald-500/20 dark:stroke-emerald-400/50',
    text: 'fill-emerald-800 dark:fill-emerald-200',
  },
  amber: {
    box: 'fill-amber-500/12 stroke-amber-500/50 dark:fill-amber-500/20 dark:stroke-amber-400/50',
    text: 'fill-amber-800 dark:fill-amber-200',
  },
  slate: {
    box: 'fill-card stroke-border',
    text: 'fill-foreground',
  },
};

function ActorLifeline({
  x,
  label,
  sublabel,
  tone = 'slate',
  height,
  w = 154,
}: {
  x: number;
  label: string;
  sublabel?: string;
  tone?: ActorTone;
  height: number;
  w?: number;
}) {
  const style = actorToneStyles[tone];
  const boxH = sublabel ? 44 : 34;
  return (
    <g>
      <line
        x1={x}
        y1={20 + boxH}
        x2={x}
        y2={height - 16}
        className="stroke-border"
        strokeWidth={1.5}
        strokeDasharray="5 4"
      />
      <rect
        x={x - w / 2}
        y={20}
        width={w}
        height={boxH}
        rx={8}
        className={style.box}
        strokeWidth={1.5}
      />
      <text
        x={x}
        y={sublabel ? 38 : 41}
        textAnchor="middle"
        className={`text-[12px] font-semibold ${style.text}`}
      >
        {label}
      </text>
      {sublabel && (
        <text
          x={x}
          y={54}
          textAnchor="middle"
          className="fill-muted-foreground font-mono text-[10px]"
        >
          {sublabel}
        </text>
      )}
    </g>
  );
}

type MsgTone = 'neutral' | 'emerald' | 'rose' | 'amber' | 'blue';

function SeqMessage({
  x1,
  x2,
  y,
  label,
  dashed = false,
  tone = 'neutral',
  markerPrefix,
}: {
  x1: number;
  x2: number;
  y: number;
  label: string;
  dashed?: boolean;
  tone?: MsgTone;
  markerPrefix: string;
}) {
  const strokeMap: Record<MsgTone, string> = {
    neutral: 'stroke-muted-foreground',
    emerald: 'stroke-emerald-500',
    rose: 'stroke-rose-500',
    amber: 'stroke-amber-500',
    blue: 'stroke-sky-500',
  };
  const textMap: Record<MsgTone, string> = {
    neutral: 'fill-foreground',
    emerald: 'fill-emerald-700 dark:fill-emerald-300',
    rose: 'fill-rose-700 dark:fill-rose-300',
    amber: 'fill-amber-800 dark:fill-amber-300',
    blue: 'fill-sky-700 dark:fill-sky-300',
  };
  const markerId = `${markerPrefix}-${tone}`;
  const midX = (x1 + x2) / 2;

  return (
    <g>
      <line
        x1={x1}
        y1={y}
        x2={x2}
        y2={y}
        className={strokeMap[tone]}
        strokeWidth={1.6}
        strokeDasharray={dashed ? '5 4' : undefined}
        markerEnd={`url(#${markerId})`}
      />
      <rect
        x={midX - Math.min(200, label.length * 3.25 + 10)}
        y={y - 17}
        width={Math.min(400, label.length * 6.5 + 20)}
        height={15}
        rx={4}
        className="fill-card/95"
      />
      <text
        x={midX}
        y={y - 6}
        textAnchor="middle"
        className={`font-mono text-[10.5px] font-medium ${textMap[tone]}`}
      >
        {label}
      </text>
    </g>
  );
}

function SeqNote({
  x,
  y,
  w,
  text,
  tone = 'amber',
}: {
  x: number;
  y: number;
  w: number;
  text: string;
  tone?: 'amber' | 'rose' | 'emerald' | 'blue';
}) {
  const styles: Record<string, { box: string; text: string }> = {
    amber: {
      box: 'fill-amber-500/12 stroke-amber-500/45 dark:fill-amber-500/15',
      text: 'fill-amber-800 dark:fill-amber-200',
    },
    rose: {
      box: 'fill-rose-500/12 stroke-rose-500/45 dark:fill-rose-500/15',
      text: 'fill-rose-700 dark:fill-rose-200',
    },
    emerald: {
      box: 'fill-emerald-500/12 stroke-emerald-500/45 dark:fill-emerald-500/15',
      text: 'fill-emerald-800 dark:fill-emerald-200',
    },
    blue: {
      box: 'fill-sky-500/12 stroke-sky-500/45 dark:fill-sky-500/15',
      text: 'fill-sky-800 dark:fill-sky-200',
    },
  };
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y}
        width={w}
        height={24}
        rx={6}
        className={styles[tone].box}
        strokeWidth={1.2}
      />
      <text
        x={x}
        y={y + 15.5}
        textAnchor="middle"
        className={`font-mono text-[10.5px] font-medium ${styles[tone].text}`}
      >
        {text}
      </text>
    </g>
  );
}

function SeqMarkers({ prefix }: { prefix: string }) {
  const tones: Array<{ key: MsgTone; cls: string }> = [
    { key: 'neutral', cls: 'fill-muted-foreground' },
    { key: 'emerald', cls: 'fill-emerald-500' },
    { key: 'rose', cls: 'fill-rose-500' },
    { key: 'amber', cls: 'fill-amber-500' },
    { key: 'blue', cls: 'fill-sky-500' },
  ];
  return (
    <defs>
      {tones.map(({ key, cls }) => (
        <marker
          key={key}
          id={`${prefix}-${key}`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" className={cls} />
        </marker>
      ))}
    </defs>
  );
}

export function SeqBookingLockDiagram() {
  return (
    <DiagramFrame
      title="1. Concurrent Cubicle Booking & ACID FOR UPDATE Locking Sequence"
      ariaLabel="Sequence diagram showing Client A and Client B concurrently posting bookings for Cubicle C4, MySQL FOR UPDATE row serialization, Client A committing 201 Created, and Client B waking up, detecting the conflict, and rolling back with 409 Conflict."
      caption="Row locks on users and seats serialize concurrent requests cleanly: Client A commits and returns 201 Created while Client B detects the committed allocation and rolls back with 409 Conflict."
      legend={[
        { label: 'Client Request', dotClass: 'bg-indigo-500' },
        { label: 'Controller / Lock', dotClass: 'bg-sky-500' },
        { label: 'Commit (201)', dotClass: 'bg-emerald-500' },
        { label: 'Conflict / Rollback (409)', dotClass: 'bg-rose-500' },
      ]}
    >
      <svg viewBox="0 0 1040 570" className="h-auto w-full min-w-[720px] select-none">
        <SeqMarkers prefix="seq1" />
        <ActorLifeline x={120} label="Client A" sublabel="Student" tone="indigo" height={570} w={140} />
        <ActorLifeline x={355} label="Client B" sublabel="Student" tone="indigo" height={570} w={140} />
        <ActorLifeline x={625} label="BookingController" sublabel="Express API" tone="blue" height={570} w={175} />
        <ActorLifeline x={900} label="MySQL Pool" sublabel="InnoDB" tone="emerald" height={570} w={155} />

        <SeqMessage x1={120} x2={617} y={98} label="POST /api/bookings (Cubicle C4, start_date)" tone="blue" markerPrefix="seq1" />
        <SeqMessage x1={355} x2={617} y={134} label="POST /api/bookings (Cubicle C4, start_date)" tone="blue" markerPrefix="seq1" />
        <SeqMessage x1={625} x2={892} y={170} label="BEGIN TX · Share lock pricing_plans & closures" markerPrefix="seq1" />
        <SeqMessage x1={625} x2={892} y={206} label="SELECT users FOR UPDATE (Lock Student A)" markerPrefix="seq1" />
        <SeqMessage x1={625} x2={892} y={242} label="SELECT seats FOR UPDATE (Lock C4 for A)" tone="blue" markerPrefix="seq1" />

        <SeqNote x={762} y={260} w={290} text="Client B blocks waiting on C4 row lock" tone="amber" />

        <SeqMessage x1={625} x2={892} y={312} label="Check seat_allocations (clear) + INSERT sub & slots" tone="emerald" markerPrefix="seq1" />
        <SeqMessage x1={625} x2={892} y={348} label="COMMIT (Releases C4 row lock)" tone="emerald" markerPrefix="seq1" />
        <SeqMessage x1={625} x2={128} y={384} label="201 Created (Booking confirmed)" dashed tone="emerald" markerPrefix="seq1" />

        <SeqNote x={762} y={404} w={290} text="Client B acquires C4 lock & reads committed slot" tone="amber" />

        <SeqMessage x1={625} x2={892} y={456} label="SELECT seat_allocations FOR UPDATE → Finds A!" tone="rose" markerPrefix="seq1" />
        <SeqMessage x1={625} x2={892} y={492} label="ROLLBACK" tone="rose" markerPrefix="seq1" />
        <SeqMessage x1={625} x2={363} y={528} label="409 Conflict (Seat unavailable)" dashed tone="rose" markerPrefix="seq1" />
      </svg>
    </DiagramFrame>
  );
}

export function SeqSeatChangeDiagram() {
  return (
    <DiagramFrame
      title="2. Student Self-Service Seat Change Sequence"
      ariaLabel="Sequence diagram showing Student Dashboard fetching availability, calling POST /api/bookings/:id/change-seat, verifying ownership and operational status, locking future allocations for update, and branching between 409 Conflict rollback or 200 OK atomic seat move."
      caption="Only future allocations (allocation_date >= CURDATE()) move to the new cubicle; historical dates remain intact on the original seat."
      legend={[
        { label: 'Student UI', dotClass: 'bg-indigo-500' },
        { label: 'API Validation', dotClass: 'bg-sky-500' },
        { label: 'Commit (200)', dotClass: 'bg-emerald-500' },
        { label: 'Conflict (409)', dotClass: 'bg-rose-500' },
      ]}
    >
      <svg viewBox="0 0 980 530" className="h-auto w-full min-w-[720px] select-none">
        <SeqMarkers prefix="seq2" />
        <ActorLifeline x={150} label="Student Dashboard" sublabel="Next.js UI" tone="indigo" height={530} w={175} />
        <ActorLifeline x={490} label="Seat & Booking API" sublabel="Express Controller" tone="blue" height={530} w={185} />
        <ActorLifeline x={830} label="MySQL Pool" sublabel="InnoDB" tone="emerald" height={530} w={155} />

        <SeqMessage x1={150} x2={482} y={96} label="GET /api/seats/availability (remaining range & shift)" tone="blue" markerPrefix="seq2" />
        <SeqMessage x1={490} x2={158} y={132} label="200 OK (Operational conflict-free cubicles)" dashed tone="emerald" markerPrefix="seq2" />
        <SeqMessage x1={150} x2={482} y={168} label="POST /api/bookings/:id/change-seat { new_seat_id }" tone="blue" markerPrefix="seq2" />
        <SeqMessage x1={490} x2={822} y={204} label="BEGIN TX · Lock sub (verify user_id) & seat (is_operational)" markerPrefix="seq2" />
        <SeqMessage x1={490} x2={822} y={240} label="Lock future slots (allocation_date >= CURDATE()) FOR UPDATE" markerPrefix="seq2" />
        <SeqMessage x1={490} x2={822} y={276} label="Check destination seat conflicts FOR UPDATE" markerPrefix="seq2" />

        {/* Alt box */}
        <rect x={60} y={298} width={860} height={210} rx={8} fill="none" className="stroke-border" strokeWidth={1.3} />
        <rect x={60} y={298} width={190} height={22} rx={6} className="fill-rose-500/15 stroke-rose-500/40" strokeWidth={1} />
        <text x={70} y={313} className="fill-rose-700 dark:fill-rose-300 font-mono text-[10px] font-bold">
          alt · Destination Conflict
        </text>
        <SeqMessage x1={490} x2={822} y={346} label="Conflict row found → ROLLBACK" tone="rose" markerPrefix="seq2" />
        <SeqMessage x1={490} x2={158} y={380} label="409 Conflict (Select another cubicle)" dashed tone="rose" markerPrefix="seq2" />

        <line x1={60} y1={398} x2={920} y2={398} className="stroke-border" strokeWidth={1.2} strokeDasharray="4 4" />
        <rect x={60} y={398} width={145} height={22} rx={6} className="fill-emerald-500/15 stroke-emerald-500/40" strokeWidth={1} />
        <text x={70} y={413} className="fill-emerald-700 dark:fill-emerald-300 font-mono text-[10px] font-bold">
          else · Clear to Move
        </text>
        <SeqMessage x1={490} x2={822} y={446} label="UPDATE seat_allocations & subscriptions.seat_id → COMMIT" tone="emerald" markerPrefix="seq2" />
        <SeqMessage x1={490} x2={158} y={482} label="200 OK (allocations_moved) + Instant UI Refresh" dashed tone="emerald" markerPrefix="seq2" />
      </svg>
    </DiagramFrame>
  );
}

export function SeqClosureRefundDiagram() {
  return (
    <DiagramFrame
      title="3. Unscheduled Library Closure & Wallet Payout Reversal Sequence"
      ariaLabel="Sequence diagram showing Staff Portal posting a closure, API Controllers deleting allocations and auto-crediting student wallets, Student Portal requesting a Cash/UPI refund payout, and Staff Portal marking the payout completed or rejected with atomic balance restoration."
      caption="Auto-credits use the active Daily Full-Day base rate (₹180 Full / ₹90 Half); rejected payouts atomically restore users.credit_balance."
      legend={[
        { label: 'Staff / Student UI', dotClass: 'bg-indigo-500' },
        { label: 'Auto-Credit / Paid', dotClass: 'bg-emerald-500' },
        { label: 'Pending Payout', dotClass: 'bg-amber-500' },
        { label: 'Rejected / Restored', dotClass: 'bg-rose-500' },
      ]}
    >
      <svg viewBox="0 0 1060 610" className="h-auto w-full min-w-[720px] select-none">
        <SeqMarkers prefix="seq3" />
        <ActorLifeline x={125} label="Staff Portal" sublabel="/admin" tone="indigo" height={610} w={145} />
        <ActorLifeline x={375} label="Student Portal" sublabel="/dashboard" tone="indigo" height={610} w={155} />
        <ActorLifeline x={655} label="API Controllers" sublabel="Closures / Wallet" tone="blue" height={610} w={175} />
        <ActorLifeline x={925} label="MySQL Pool" sublabel="InnoDB" tone="emerald" height={610} w={155} />

        <SeqMessage x1={125} x2={647} y={96} label="POST /api/closures (date range + reason)" tone="blue" markerPrefix="seq3" />
        <SeqMessage x1={655} x2={917} y={130} label="BEGIN TX · INSERT library_closures + Lock slots" markerPrefix="seq3" />
        <SeqMessage x1={655} x2={917} y={164} label="Credit balance (+₹180 Full / +₹90 Half) + closure_credit" tone="emerald" markerPrefix="seq3" />
        <SeqMessage x1={655} x2={917} y={198} label="DELETE closed seat_allocations + COMMIT" tone="emerald" markerPrefix="seq3" />
        <SeqMessage x1={655} x2={133} y={232} label="201 Created (allocations_removed)" dashed tone="emerald" markerPrefix="seq3" />

        <SeqMessage x1={375} x2={647} y={272} label="POST /api/wallet/redeem { amount }" tone="amber" markerPrefix="seq3" />
        <SeqMessage x1={655} x2={917} y={306} label="Deduct credit_balance + INSERT pending_payout" tone="amber" markerPrefix="seq3" />
        <SeqMessage x1={655} x2={383} y={340} label="201 Created (pending_payout)" dashed tone="amber" markerPrefix="seq3" />

        <SeqMessage x1={125} x2={647} y={376} label="PATCH /api/wallet/payouts/:id { status }" tone="blue" markerPrefix="seq3" />

        <rect x={55} y={394} width={950} height={194} rx={8} fill="none" className="stroke-border" strokeWidth={1.3} />
        <rect x={55} y={394} width={165} height={22} rx={6} className="fill-emerald-500/15 stroke-emerald-500/40" strokeWidth={1} />
        <text x={65} y={409} className="fill-emerald-700 dark:fill-emerald-300 font-mono text-[10px] font-bold">
          alt · Mark Paid (completed)
        </text>
        <SeqMessage x1={655} x2={917} y={440} label="Lock payout row → UPDATE status = completed + COMMIT" tone="emerald" markerPrefix="seq3" />
        <SeqMessage x1={655} x2={133} y={474} label="200 OK (Cash / UPI settled)" dashed tone="emerald" markerPrefix="seq3" />

        <line x1={55} y1={490} x2={1005} y2={490} className="stroke-border" strokeWidth={1.2} strokeDasharray="4 4" />
        <rect x={55} y={490} width={160} height={22} rx={6} className="fill-rose-500/15 stroke-rose-500/40" strokeWidth={1} />
        <text x={65} y={505} className="fill-rose-700 dark:fill-rose-300 font-mono text-[10px] font-bold">
          else · Reject Payout
        </text>
        <SeqMessage x1={655} x2={917} y={536} label="Restore credit_balance + status = rejected + COMMIT" tone="rose" markerPrefix="seq3" />
        <SeqMessage x1={655} x2={133} y={570} label="200 OK (Balance restored to student)" dashed tone="rose" markerPrefix="seq3" />
      </svg>
    </DiagramFrame>
  );
}

export function SeqPasswordResetDiagram() {
  return (
    <DiagramFrame
      title="4. Password Recovery (15-Minute Single-Use Token) Sequence"
      ariaLabel="Sequence diagram across User, Frontend, AuthController, MySQL Pool, and Resend or Console showing POST /api/auth/forgot-password, replacing prior tokens with a 15-minute token, async email delivery or console log, generic 200 OK response, and single-use atomic password reset."
      caption="All forgot-password requests return the same generic 200 OK message to prevent account enumeration; tokens expire in 15 minutes and are deleted upon redemption."
      legend={[
        { label: 'User / Frontend', dotClass: 'bg-indigo-500' },
        { label: 'AuthController', dotClass: 'bg-sky-500' },
        { label: 'MySQL Transaction', dotClass: 'bg-emerald-500' },
        { label: 'Resend / Dev Log', dotClass: 'bg-amber-500' },
      ]}
    >
      <svg viewBox="0 0 1100 540" className="h-auto w-full min-w-[720px] select-none">
        <SeqMarkers prefix="seq4" />
        <ActorLifeline x={95} label="User" sublabel="Browser" tone="indigo" height={540} w={120} />
        <ActorLifeline x={305} label="Frontend" sublabel="Next.js UI" tone="indigo" height={540} w={145} />
        <ActorLifeline x={545} label="AuthController" sublabel="Express API" tone="blue" height={540} w={165} />
        <ActorLifeline x={795} label="MySQL Pool" sublabel="InnoDB" tone="emerald" height={540} w={150} />
        <ActorLifeline x={1005} label="Resend / Log" sublabel="Prod / Dev" tone="amber" height={540} w={145} />

        <SeqMessage x1={95} x2={297} y={96} label="Submit email (/forgot-password)" tone="blue" markerPrefix="seq4" />
        <SeqMessage x1={305} x2={537} y={132} label="POST /api/auth/forgot-password" tone="blue" markerPrefix="seq4" />
        <SeqMessage x1={545} x2={787} y={168} label="BEGIN · Lock user · DELETE prior tokens" markerPrefix="seq4" />
        <SeqMessage x1={545} x2={787} y={204} label="INSERT 64-hex token (expires_at = NOW() + 15m) + COMMIT" tone="emerald" markerPrefix="seq4" />
        <SeqMessage x1={545} x2={997} y={240} label="Async Resend REST (prod) / console.log (dev)" dashed tone="amber" markerPrefix="seq4" />
        <SeqMessage x1={545} x2={313} y={276} label="200 OK (Generic anti-enumeration message)" dashed tone="emerald" markerPrefix="seq4" />

        <SeqMessage x1={95} x2={297} y={322} label="Open ?token=... & submit password" tone="blue" markerPrefix="seq4" />
        <SeqMessage x1={305} x2={537} y={358} label="POST /api/auth/reset-password" tone="blue" markerPrefix="seq4" />
        <SeqMessage x1={545} x2={787} y={394} label="BEGIN · Lock user & token (expires_at > NOW())" markerPrefix="seq4" />
        <SeqMessage x1={545} x2={787} y={430} label="UPDATE password_hash (bcrypt 12) + DELETE token" tone="emerald" markerPrefix="seq4" />
        <SeqMessage x1={545} x2={787} y={466} label="COMMIT" tone="emerald" markerPrefix="seq4" />
        <SeqMessage x1={545} x2={313} y={502} label="200 OK → Redirect to /login" dashed tone="emerald" markerPrefix="seq4" />
      </svg>
    </DiagramFrame>
  );
}
