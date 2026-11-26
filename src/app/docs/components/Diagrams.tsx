'use client';

import React from 'react';
import type { DiagramId } from '../data/types';
import {
  SeqBookingLockDiagram,
  SeqClosureRefundDiagram,
  SeqPasswordResetDiagram,
  SeqSeatChangeDiagram,
} from './SequenceDiagrams';

interface DiagramFrameProps {
  title: string;
  caption: string;
  ariaLabel: string;
  children: React.ReactNode;
  legend: Array<{ label: string; dotClass: string }>;
}

export function DiagramFrame({
  title,
  caption,
  ariaLabel,
  children,
  legend,
}: DiagramFrameProps) {
  return (
    <figure
      role="img"
      aria-label={ariaLabel}
      className="overflow-hidden rounded-xl border border-border bg-card shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
        <span className="text-xs font-semibold tracking-tight text-foreground">
          {title}
        </span>
        <div className="flex flex-wrap items-center gap-3">
          {legend.map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"
            >
              <span className={`size-2 rounded-full ${item.dotClass}`} />
              {item.label}
            </span>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto bg-background/60 p-4">
        {children}
      </div>
      <figcaption className="border-t border-border bg-muted/20 px-4 py-2.5 text-xs text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}

type DomainTone = 'identity' | 'inventory' | 'reservations' | 'operations';

interface EntityColumn {
  name: string;
  key?: 'PK' | 'FK' | 'UQ';
  note?: string;
}

interface EntityBoxProps {
  x: number;
  y: number;
  w: number;
  title: string;
  domain: DomainTone;
  columns: EntityColumn[];
}

const domainStyles: Record<
  DomainTone,
  { headerFill: string; borderStroke: string; titleFill: string }
> = {
  identity: {
    headerFill: 'fill-blue-500/15 dark:fill-blue-500/20',
    borderStroke: 'stroke-blue-500/45 dark:stroke-blue-400/45',
    titleFill: 'fill-blue-700 dark:fill-blue-300',
  },
  inventory: {
    headerFill: 'fill-emerald-500/15 dark:fill-emerald-500/20',
    borderStroke: 'stroke-emerald-500/45 dark:stroke-emerald-400/45',
    titleFill: 'fill-emerald-700 dark:fill-emerald-300',
  },
  reservations: {
    headerFill: 'fill-violet-500/15 dark:fill-violet-500/20',
    borderStroke: 'stroke-violet-500/45 dark:stroke-violet-400/45',
    titleFill: 'fill-violet-700 dark:fill-violet-300',
  },
  operations: {
    headerFill: 'fill-amber-500/15 dark:fill-amber-500/20',
    borderStroke: 'stroke-amber-500/45 dark:stroke-amber-400/45',
    titleFill: 'fill-amber-800 dark:fill-amber-300',
  },
};

function keyBadgeStyle(key: 'PK' | 'FK' | 'UQ') {
  switch (key) {
    case 'PK':
      return {
        rect: 'fill-amber-500/15 stroke-amber-500/50',
        text: 'fill-amber-700 dark:fill-amber-300',
      };
    case 'FK':
      return {
        rect: 'fill-blue-500/15 stroke-blue-500/50',
        text: 'fill-blue-700 dark:fill-blue-300',
      };
    case 'UQ':
      return {
        rect: 'fill-emerald-500/15 stroke-emerald-500/50',
        text: 'fill-emerald-700 dark:fill-emerald-300',
      };
  }
}

function EntityBox({ x, y, w, title, domain, columns }: EntityBoxProps) {
  const rowH = 22;
  const headerH = 30;
  const h = headerH + columns.length * rowH + 8;
  const tone = domainStyles[domain];

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={10}
        className={`fill-card ${tone.borderStroke}`}
        strokeWidth={1.5}
      />
      <path
        d={`M ${x} ${y + 10} Q ${x} ${y} ${x + 10} ${y} L ${x + w - 10} ${y} Q ${x + w} ${y} ${x + w} ${y + 10} L ${x + w} ${y + headerH} L ${x} ${y + headerH} Z`}
        className={tone.headerFill}
      />
      <line
        x1={x}
        y1={y + headerH}
        x2={x + w}
        y2={y + headerH}
        className="stroke-border"
        strokeWidth={1}
      />
      <text
        x={x + 12}
        y={y + 20}
        className={`font-mono text-[12px] font-bold ${tone.titleFill}`}
      >
        {title}
      </text>

      {columns.map((col, idx) => {
        const cy = y + headerH + 17 + idx * rowH;
        const badge = col.key ? keyBadgeStyle(col.key) : null;
        return (
          <g key={col.name}>
            {col.key && badge && (
              <>
                <rect
                  x={x + 10}
                  y={cy - 10}
                  width={24}
                  height={14}
                  rx={4}
                  className={badge.rect}
                  strokeWidth={1}
                />
                <text
                  x={x + 22}
                  y={cy}
                  textAnchor="middle"
                  className={`font-mono text-[9px] font-bold ${badge.text}`}
                >
                  {col.key}
                </text>
              </>
            )}
            <text
              x={x + (col.key ? 40 : 12)}
              y={cy}
              className="fill-foreground font-mono text-[11px]"
            >
              {col.name}
            </text>
            {col.note && (
              <text
                x={x + w - 10}
                y={cy}
                textAnchor="end"
                className="fill-muted-foreground font-mono text-[9.5px]"
              >
                {col.note}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

function ErSchemaDiagram() {
  return (
    <DiagramFrame
      title="10-Table MySQL Entity-Relationship Schema (library_management)"
      ariaLabel="Entity relationship diagram showing all 10 MySQL tables across Identity, Inventory and Pricing, Reservations, and Financials and Operations domains with cardinality and cascade markers."
      caption="All 10 InnoDB tables grouped by domain. Cascade deletes apply to password_resets.user_id, seat_allocations.subscription_id, and notices.target_user_id; financial and audit references preserve history via RESTRICT."
      legend={[
        { label: 'Identity', dotClass: 'bg-blue-500' },
        { label: 'Inventory & Pricing', dotClass: 'bg-emerald-500' },
        { label: 'Reservations', dotClass: 'bg-violet-500' },
        { label: 'Financials & Ops', dotClass: 'bg-amber-500' },
      ]}
    >
      <svg
        viewBox="0 0 1160 850"
        className="h-auto w-full min-w-[720px] select-none"
      >
        <defs>
          <marker
            id="er-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-muted-foreground" />
          </marker>
          <marker
            id="er-arrow-cascade"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-rose-500" />
          </marker>
        </defs>

        {/* Orthogonal Relationship Connectors */}
        {/* 1. users -> password_resets (CASCADE) */}
        <path
          d="M 330 115 L 252 115"
          fill="none"
          className="stroke-rose-500/80"
          strokeWidth={1.6}
          markerEnd="url(#er-arrow-cascade)"
        />
        <rect x="266" y="96" width="54" height="15" rx={4} className="fill-rose-500/15 stroke-rose-500/40" strokeWidth={1} />
        <text x="293" y="107" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 font-mono text-[9px] font-semibold">
          CASCADE
        </text>
        <text x="293" y="129" textAnchor="middle" className="fill-muted-foreground font-mono text-[9.5px]">
          1 : 0..N
        </text>

        {/* 2. users -> subscriptions */}
        <path
          d="M 455 204 L 455 304"
          fill="none"
          className="stroke-muted-foreground/75"
          strokeWidth={1.6}
          markerEnd="url(#er-arrow)"
        />
        <text x="464" y="260" className="fill-muted-foreground font-mono text-[9.5px]">
          1 : N (user_id)
        </text>

        {/* 3. pricing_plans -> subscriptions */}
        <path
          d="M 650 204 L 650 278 L 570 278 L 570 304"
          fill="none"
          className="stroke-muted-foreground/75"
          strokeWidth={1.6}
          markerEnd="url(#er-arrow)"
        />
        <text x="610" y="272" textAnchor="middle" className="fill-muted-foreground font-mono text-[9.5px]">
          1 : N (pricing_plan_id)
        </text>

        {/* 4. seats -> subscriptions */}
        <path
          d="M 940 160 L 940 244 L 680 244 L 680 356 L 626 356"
          fill="none"
          className="stroke-muted-foreground/75"
          strokeWidth={1.6}
          markerEnd="url(#er-arrow)"
        />
        <text x="805" y="238" textAnchor="middle" className="fill-muted-foreground font-mono text-[9.5px]">
          1 : N (seat_id)
        </text>

        {/* 5. seats -> seat_allocations */}
        <path
          d="M 975 160 L 975 304"
          fill="none"
          className="stroke-muted-foreground/75"
          strokeWidth={1.6}
          markerEnd="url(#er-arrow)"
        />
        <text x="984" y="258" className="fill-muted-foreground font-mono text-[9.5px]">
          1 : N (seat_id)
        </text>

        {/* 6. subscriptions -> seat_allocations (CASCADE) */}
        <path
          d="M 620 422 L 732 422"
          fill="none"
          className="stroke-rose-500/80"
          strokeWidth={1.6}
          markerEnd="url(#er-arrow-cascade)"
        />
        <rect x="649" y="401" width="54" height="15" rx={4} className="fill-rose-500/15 stroke-rose-500/40" strokeWidth={1} />
        <text x="676" y="412" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 font-mono text-[9px] font-semibold">
          CASCADE
        </text>
        <text x="676" y="436" textAnchor="middle" className="fill-muted-foreground font-mono text-[9.5px]">
          1 : N
        </text>

        {/* 7. users -> wallet_transactions */}
        <path
          d="M 330 175 L 288 175 L 288 378 L 266 378"
          fill="none"
          className="stroke-muted-foreground/75"
          strokeWidth={1.6}
          markerEnd="url(#er-arrow)"
        />
        <text x="282" y="294" textAnchor="end" className="fill-muted-foreground font-mono text-[9.5px]">
          1 : 0..N
        </text>

        {/* 8. users -> library_closures (created_by) */}
        <path
          d="M 345 204 L 345 232 L 302 232 L 302 606 L 145 606 L 145 634"
          fill="none"
          className="stroke-muted-foreground/75"
          strokeWidth={1.5}
          markerEnd="url(#er-arrow)"
        />
        <text x="210" y="600" textAnchor="middle" className="fill-muted-foreground font-mono text-[9.5px]">
          1 : 0..N (created_by)
        </text>

        {/* 9a. users -> notices (created_by) */}
        <path
          d="M 365 204 L 365 248 L 315 248 L 315 596 L 425 596 L 425 634"
          fill="none"
          className="stroke-muted-foreground/75"
          strokeWidth={1.5}
          markerEnd="url(#er-arrow)"
        />
        <text x="372" y="590" textAnchor="middle" className="fill-muted-foreground font-mono text-[9px]">
          1:0..N created_by
        </text>

        {/* 9b. users -> notices (target_user_id NULL CASCADE) */}
        <path
          d="M 385 204 L 385 262 L 326 262 L 326 614 L 525 614 L 525 634"
          fill="none"
          className="stroke-rose-500/80"
          strokeWidth={1.5}
          strokeDasharray="4 3"
          markerEnd="url(#er-arrow-cascade)"
        />
        <rect x="444" y="606" width="60" height="14" rx={4} className="fill-rose-500/15 stroke-rose-500/40" strokeWidth={1} />
        <text x="474" y="616" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 font-mono text-[8.5px] font-semibold">
          NULL CASCADE
        </text>

        {/* 10a. users -> maintenance_requests */}
        <path
          d="M 405 204 L 405 276 L 334 276 L 334 590 L 820 590 L 820 634"
          fill="none"
          className="stroke-muted-foreground/75"
          strokeWidth={1.5}
          markerEnd="url(#er-arrow)"
        />
        <text x="740" y="584" textAnchor="middle" className="fill-muted-foreground font-mono text-[9.5px]">
          1 : 0..N (user_id)
        </text>

        {/* 10b. seats -> maintenance_requests */}
        <path
          d="M 1055 160 L 1055 710 L 1004 710"
          fill="none"
          className="stroke-muted-foreground/75"
          strokeWidth={1.6}
          markerEnd="url(#er-arrow)"
        />
        <text x="1064" y="452" className="fill-muted-foreground font-mono text-[9.5px]">
          1 : 0..N (seat_id)
        </text>

        {/* Row 1: Identity + Inventory & Pricing */}
        <EntityBox
          x={24}
          y={34}
          w={224}
          title="password_resets"
          domain="identity"
          columns={[
            { name: 'id', key: 'PK' },
            { name: 'user_id', key: 'FK', note: 'CASCADE' },
            { name: 'token', key: 'UQ', note: '64-hex' },
            { name: 'expires_at', note: '15 min' },
          ]}
        />

        <EntityBox
          x={330}
          y={34}
          w={250}
          title="users"
          domain="identity"
          columns={[
            { name: 'id', key: 'PK' },
            { name: 'email', key: 'UQ' },
            { name: 'role', note: 'student|mgr|adm' },
            { name: 'status', note: 'act|inact|blk' },
            { name: 'credit_balance', note: 'DECIMAL(10,2)' },
            { name: 'deleted_at', note: 'soft-delete' },
          ]}
        />

        <EntityBox
          x={632}
          y={34}
          w={235}
          title="pricing_plans"
          domain="inventory"
          columns={[
            { name: 'id', key: 'PK' },
            { name: 'duration_type', note: 'd|w|m' },
            { name: 'shift (shift_type)', note: 'full|1st|2nd' },
            { name: 'price', note: 'INR' },
            { name: 'start_time', note: '08:00 AM+' },
            { name: 'end_time', note: '08/10 PM' },
          ]}
        />

        <EntityBox
          x={908}
          y={34}
          w={222}
          title="seats"
          domain="inventory"
          columns={[
            { name: 'id', key: 'PK' },
            { name: 'seat_number', key: 'UQ', note: '[C1–C20]' },
            { name: 'is_operational', note: 'BOOLEAN' },
            { name: 'updated_at', note: 'TIMESTAMP' },
          ]}
        />

        {/* Row 2: Financials + Reservations */}
        <EntityBox
          x={24}
          y={310}
          w={236}
          title="wallet_transactions"
          domain="operations"
          columns={[
            { name: 'id', key: 'PK' },
            { name: 'user_id', key: 'FK' },
            { name: 'amount', note: 'DECIMAL(10,2)' },
            { name: 'type', note: 'credit|deduct|payout' },
            { name: 'status', note: 'comp|pend|rej' },
          ]}
        />

        <EntityBox
          x={345}
          y={310}
          w={275}
          title="subscriptions"
          domain="reservations"
          columns={[
            { name: 'id', key: 'PK' },
            { name: 'user_id', key: 'FK' },
            { name: 'seat_id', key: 'FK' },
            { name: 'pricing_plan_id', key: 'FK' },
            { name: 'shift', note: 'full|1st|2nd' },
            { name: 'start_date', note: 'DATE' },
            { name: 'end_date', note: 'DATE (active)' },
            { name: 'amount_paid', note: 'net INR' },
            { name: 'status (payment)', note: 'pend|comp' },
          ]}
        />

        <EntityBox
          x={738}
          y={310}
          w={265}
          title="seat_allocations"
          domain="reservations"
          columns={[
            { name: 'id', key: 'PK' },
            { name: 'subscription_id', key: 'FK', note: 'CASCADE' },
            { name: 'seat_id', key: 'FK' },
            { name: 'allocation_date', key: 'UQ', note: 'open date' },
            { name: 'shift', key: 'UQ', note: 'slot key' },
          ]}
        />

        {/* Row 3: Financials & Operations */}
        <EntityBox
          x={24}
          y={640}
          w={250}
          title="library_closures"
          domain="operations"
          columns={[
            { name: 'id', key: 'PK' },
            { name: 'closure_date', key: 'UQ', note: 'DATE' },
            { name: 'reason', note: 'VARCHAR(255)' },
            { name: 'created_by', key: 'FK' },
          ]}
        />

        <EntityBox
          x={345}
          y={640}
          w={275}
          title="notices"
          domain="operations"
          columns={[
            { name: 'id', key: 'PK' },
            { name: 'title', note: 'VARCHAR(150)' },
            { name: 'target_user_id', key: 'FK', note: 'NULL|CASCADE' },
            { name: 'created_by', key: 'FK' },
          ]}
        />

        <EntityBox
          x={738}
          y={640}
          w={260}
          title="maintenance_requests"
          domain="operations"
          columns={[
            { name: 'id', key: 'PK' },
            { name: 'seat_id', key: 'FK' },
            { name: 'user_id', key: 'FK' },
            { name: 'status', note: 'open|resolved' },
          ]}
        />
      </svg>
    </DiagramFrame>
  );
}

function FlowNode({
  x,
  y,
  w,
  h,
  title,
  lines,
  tone = 'neutral',
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  lines: string[];
  tone?: 'neutral' | 'blue' | 'emerald' | 'amber' | 'rose';
}) {
  const styles: Record<string, { box: string; title: string }> = {
    neutral: {
      box: 'fill-card stroke-border',
      title: 'fill-foreground',
    },
    blue: {
      box: 'fill-blue-500/10 stroke-blue-500/45 dark:fill-blue-500/15',
      title: 'fill-blue-700 dark:fill-blue-300',
    },
    emerald: {
      box: 'fill-emerald-500/10 stroke-emerald-500/45 dark:fill-emerald-500/15',
      title: 'fill-emerald-700 dark:fill-emerald-300',
    },
    amber: {
      box: 'fill-amber-500/10 stroke-amber-500/50 dark:fill-amber-500/15',
      title: 'fill-amber-800 dark:fill-amber-300',
    },
    rose: {
      box: 'fill-rose-500/10 stroke-rose-500/50 dark:fill-rose-500/15',
      title: 'fill-rose-700 dark:fill-rose-300',
    },
  };

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={10}
        className={styles[tone].box}
        strokeWidth={1.5}
      />
      <text
        x={x + w / 2}
        y={y + 22}
        textAnchor="middle"
        className={`text-[12px] font-semibold ${styles[tone].title}`}
      >
        {title}
      </text>
      {lines.map((line, i) => (
        <text
          key={i}
          x={x + w / 2}
          y={y + 40 + i * 15}
          textAnchor="middle"
          className="fill-muted-foreground font-mono text-[10px]"
        >
          {line}
        </text>
      ))}
    </g>
  );
}

function AppAuthFlowDiagram() {
  return (
    <DiagramFrame
      title="Application Routing, Password Recovery & Live JWT Revocation Flow"
      ariaLabel="Flow diagram showing public entry routes, 15-minute password recovery via Resend or console fallback, protected ApiClient requests, live MySQL status and soft-delete check, 403 revocation redirect, and role-based routing."
      caption="Protected API routes never trust JWT claims alone: authenticate queries live MySQL status and deleted_at on every request."
      legend={[
        { label: 'Public / Entry', dotClass: 'bg-blue-500' },
        { label: 'Middleware Gate', dotClass: 'bg-amber-500' },
        { label: 'Revoked / 403', dotClass: 'bg-rose-500' },
        { label: 'Authorized Workspace', dotClass: 'bg-emerald-500' },
      ]}
    >
      <svg
        viewBox="0 0 1080 460"
        className="h-auto w-full min-w-[720px] select-none"
      >
        <defs>
          <marker
            id="auth-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-muted-foreground" />
          </marker>
          <marker
            id="auth-arrow-rose"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-rose-500" />
          </marker>
          <marker
            id="auth-arrow-emerald"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-emerald-500" />
          </marker>
        </defs>

        {/* Top row: Public & Recovery */}
        <FlowNode
          x={24}
          y={28}
          w={165}
          h={74}
          title="Public Landing (/)"
          lines={['Pricing snapshot', 'Book / Sign in CTAs', '/docs portal']}
          tone="blue"
        />
        <FlowNode
          x={245}
          y={28}
          w={195}
          h={74}
          title="/login & /register"
          lines={['RHF native validation', 'JWT + AuthContext', 'lms_token in storage']}
          tone="blue"
        />
        <FlowNode
          x={500}
          y={28}
          w={235}
          h={74}
          title="/forgot-password"
          lines={['15-min single-use token', 'Prod: Resend REST fetch', 'Dev: console.log fallback']}
          tone="neutral"
        />
        <FlowNode
          x={795}
          y={28}
          w={255}
          h={74}
          title="/reset-password?token=..."
          lines={['DB checks expires_at > NOW()', 'Atomic password update', 'Consumes token + -> /login']}
          tone="neutral"
        />

        <path d="M 189 65 L 239 65" fill="none" className="stroke-muted-foreground" strokeWidth={1.6} markerEnd="url(#auth-arrow)" />
        <path d="M 440 65 L 494 65" fill="none" className="stroke-muted-foreground" strokeWidth={1.6} markerEnd="url(#auth-arrow)" />
        <path d="M 735 65 L 789 65" fill="none" className="stroke-muted-foreground" strokeWidth={1.6} markerEnd="url(#auth-arrow)" />

        {/* Bottom row: Protected Request Pipeline */}
        <FlowNode
          x={24}
          y={195}
          w={205}
          h={86}
          title="Axios ApiClient"
          lines={['Request interceptor', 'Injects Bearer JWT', 'Targets NEXT_PUBLIC_API_URL']}
          tone="neutral"
        />
        <FlowNode
          x={285}
          y={195}
          w={250}
          h={86}
          title="authenticate Middleware"
          lines={['1. Verify JWT_SECRET sig', '2. Query live MySQL row:', 'status & deleted_at']}
          tone="amber"
        />

        {/* Branch: Revoked 403 */}
        <FlowNode
          x={285}
          y={346}
          w={250}
          h={82}
          title="403 Forbidden · Revoked"
          lines={['blacklisted OR deleted_at', 'Client clears lms_token', 'Redirects -> /login']}
          tone="rose"
        />

        {/* Branch: Role Router */}
        <FlowNode
          x={595}
          y={195}
          w={195}
          h={86}
          title="authorizeRoles Gate"
          lines={['Checks req.user.role', 'student vs manager/admin', '403 on role mismatch']}
          tone="amber"
        />

        <FlowNode
          x={845}
          y={146}
          w={205}
          h={78}
          title="/dashboard (Student)"
          lines={['Bookings, C1-C20 map', 'Wallet, Notices, Tickets']}
          tone="emerald"
        />
        <FlowNode
          x={845}
          y={258}
          w={205}
          h={78}
          title="/admin (Manager/Admin)"
          lines={['Directory, Seats, Closures', 'Payouts, Notices, Pricing*']}
          tone="emerald"
        />

        {/* Connectors */}
        <path d="M 342 102 L 342 148 L 126 148 L 126 189" fill="none" className="stroke-muted-foreground" strokeWidth={1.5} markerEnd="url(#auth-arrow)" />
        <text x="230" y="142" textAnchor="middle" className="fill-muted-foreground font-mono text-[9.5px]">
          Protected route call
        </text>

        <path d="M 229 238 L 279 238" fill="none" className="stroke-muted-foreground" strokeWidth={1.6} markerEnd="url(#auth-arrow)" />

        {/* Revoked vertical branch */}
        <path d="M 410 281 L 410 340" fill="none" className="stroke-rose-500" strokeWidth={1.6} markerEnd="url(#auth-arrow-rose)" />
        <text x="420" y="315" className="fill-rose-600 dark:fill-rose-400 font-mono text-[9.5px] font-semibold">
          revoked / deleted
        </text>

        {/* Active branch */}
        <path d="M 535 238 L 589 238" fill="none" className="stroke-emerald-500" strokeWidth={1.6} markerEnd="url(#auth-arrow-emerald)" />
        <text x="562" y="229" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 font-mono text-[9.5px] font-semibold">
          valid
        </text>

        {/* Role branches */}
        <path d="M 790 222 L 818 222 L 818 185 L 839 185" fill="none" className="stroke-emerald-500" strokeWidth={1.6} markerEnd="url(#auth-arrow-emerald)" />
        <path d="M 790 254 L 818 254 L 818 297 L 839 297" fill="none" className="stroke-emerald-500" strokeWidth={1.6} markerEnd="url(#auth-arrow-emerald)" />
      </svg>
    </DiagramFrame>
  );
}

function BookingFlowDiagram() {
  return (
    <DiagramFrame
      title="Student Booking, Closure-Skipping Schedule & Self-Collision Gate"
      ariaLabel="Flow diagram of student booking from duration and shift selection, start date picker with red closed dates, auto-calculated closure-skipping end date, C1 to C20 seat map, 3-way student self-collision gate, optional wallet offset, and ACID SELECT FOR UPDATE commit."
      caption="Schedule calculation skips scheduled library_closures to guarantee 1, 7, or 30 active study days; self-collision allows complementary halves and uncapped Daily Full-Day overrides with an amber warning."
      legend={[
        { label: 'Selection & Schedule', dotClass: 'bg-blue-500' },
        { label: 'Hard Conflict (409)', dotClass: 'bg-rose-500' },
        { label: 'Amber Warning', dotClass: 'bg-amber-500' },
        { label: 'ACID Commit', dotClass: 'bg-emerald-500' },
      ]}
    >
      <svg
        viewBox="0 0 1120 500"
        className="h-auto w-full min-w-[720px] select-none"
      >
        <defs>
          <marker id="bk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-muted-foreground" />
          </marker>
          <marker id="bk-arrow-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-rose-500" />
          </marker>
          <marker id="bk-arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-amber-500" />
          </marker>
          <marker id="bk-arrow-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-emerald-500" />
          </marker>
        </defs>

        {/* Row 1: Selection pipeline */}
        <FlowNode
          x={20}
          y={28}
          w={230}
          h={80}
          title="1. Duration & Time Shift"
          lines={['Daily / Weekly / Monthly', '1st Half / 2nd Half / Full Day', 'Daily locks Full Day only']}
          tone="blue"
        />
        <FlowNode
          x={290}
          y={28}
          w={240}
          h={80}
          title="2. Start Date Picker"
          lines={['Past dates disabled', 'Red strikethrough = closed', 'Closed start -> 409 Conflict']}
          tone="blue"
        />
        <FlowNode
          x={570}
          y={28}
          w={250}
          h={80}
          title="3. Closure-Skipping End Date"
          lines={['Read-only MMM d, yyyy', 'Counts 1 / 7 / 30 open days', 'Skips library_closures']}
          tone="blue"
        />
        <FlowNode
          x={860}
          y={28}
          w={240}
          h={80}
          title="4. Cubicle Grid (C1–C20)"
          lines={['GET /seats/availability', 'Hides offline & conflicting', 'Complementary half allowed']}
          tone="neutral"
        />

        <path d="M 250 68 L 284 68" fill="none" className="stroke-muted-foreground" strokeWidth={1.6} markerEnd="url(#bk-arrow)" />
        <path d="M 530 68 L 564 68" fill="none" className="stroke-muted-foreground" strokeWidth={1.6} markerEnd="url(#bk-arrow)" />
        <path d="M 820 68 L 854 68" fill="none" className="stroke-muted-foreground" strokeWidth={1.6} markerEnd="url(#bk-arrow)" />

        {/* Gate header */}
        <FlowNode
          x={350}
          y={152}
          w={420}
          h={62}
          title="5. Student Self-Collision Gate (UI + Server)"
          lines={['Compares open allocation dates against confirmed passes']}
          tone="neutral"
        />
        <path d="M 980 108 L 980 132 L 560 132 L 560 146" fill="none" className="stroke-muted-foreground" strokeWidth={1.6} markerEnd="url(#bk-arrow)" />

        {/* 3 Outcomes */}
        <FlowNode
          x={24}
          y={264}
          w={320}
          h={88}
          title="Hard Conflict -> Red Block (409)"
          lines={['Already Full Day / both halves,', 'duplicate half-shift, or Weekly/Monthly', 'Full Day overlap -> Submit disabled']}
          tone="rose"
        />
        <FlowNode
          x={385}
          y={264}
          w={350}
          h={88}
          title="Daily Full Day Over 1 Half -> Amber Warn"
          lines={['Shows existing cubicle & extra-cost notice', 'Student may proceed at own discretion', 'No separate day-count cap']}
          tone="amber"
        />
        <FlowNode
          x={775}
          y={264}
          w={320}
          h={88}
          title="Complementary Half / Free Dates"
          lines={['first_half + second_half on open date', 'or zero date overlap -> No warning', 'Proceed directly to checkout']}
          tone="emerald"
        />

        <path d="M 430 214 L 430 238 L 184 238 L 184 258" fill="none" className="stroke-rose-500" strokeWidth={1.6} markerEnd="url(#bk-arrow-rose)" />
        <path d="M 560 214 L 560 258" fill="none" className="stroke-amber-500" strokeWidth={1.6} markerEnd="url(#bk-arrow-amber)" />
        <path d="M 690 214 L 690 238 L 935 238 L 935 258" fill="none" className="stroke-emerald-500" strokeWidth={1.6} markerEnd="url(#bk-arrow-emerald)" />

        {/* Checkout & ACID */}
        <FlowNode
          x={260}
          y={402}
          w={290}
          h={74}
          title="6. Optional Wallet Offset"
          lines={['use_wallet_credit = true', 'discount = min(price, credit_balance)', 'Logs booking_deduction']}
          tone="neutral"
        />
        <FlowNode
          x={600}
          y={402}
          w={360}
          h={74}
          title="7. ACID SELECT ... FOR UPDATE Commit"
          lines={['Locks plan, closures, user, seat, allocations', 'Inserts subscription + N allocation rows', 'Refreshes passes & C1-C20 map instantly']}
          tone="emerald"
        />

        <path d="M 560 352 L 560 378 L 405 378 L 405 396" fill="none" className="stroke-amber-500" strokeWidth={1.6} markerEnd="url(#bk-arrow-amber)" />
        <path d="M 935 352 L 935 378 L 445 378 L 445 396" fill="none" className="stroke-emerald-500" strokeWidth={1.6} markerEnd="url(#bk-arrow-emerald)" />
        <path d="M 550 439 L 594 439" fill="none" className="stroke-emerald-500" strokeWidth={1.6} markerEnd="url(#bk-arrow-emerald)" />
      </svg>
    </DiagramFrame>
  );
}

function ClosureWalletFlowDiagram() {
  return (
    <DiagramFrame
      title="Unscheduled Closure Auto-Credit & Wallet Refund Payout Workflow"
      ariaLabel="Flow diagram showing staff scheduling a closure, ACID deletion of overlapping allocations, automatic student wallet credits at 100% or 50% of daily full-day rate, and two student paths: checkout deduction or Cash/UPI payout with staff approval or rejection balance restoration."
      caption="Credits are computed from the current Daily Full-Day rate (₹180 full / ₹90 half). Rejected Cash/UPI payout requests atomically restore credit_balance."
      legend={[
        { label: 'Staff Action', dotClass: 'bg-blue-500' },
        { label: 'Auto-Credit Ledger', dotClass: 'bg-emerald-500' },
        { label: 'Payout Pending', dotClass: 'bg-amber-500' },
        { label: 'Rejected / Restored', dotClass: 'bg-rose-500' },
      ]}
    >
      <svg
        viewBox="0 0 1100 410"
        className="h-auto w-full min-w-[720px] select-none"
      >
        <defs>
          <marker id="cw-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-muted-foreground" />
          </marker>
          <marker id="cw-arrow-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-emerald-500" />
          </marker>
          <marker id="cw-arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-amber-500" />
          </marker>
          <marker id="cw-arrow-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-rose-500" />
          </marker>
        </defs>

        {/* Top pipeline */}
        <FlowNode
          x={20}
          y={32}
          w={230}
          h={82}
          title="1. Staff Schedules Closure"
          lines={['POST /api/closures', 'Single date or range', 'Inserts library_closures']}
          tone="blue"
        />
        <FlowNode
          x={290}
          y={32}
          w={250}
          h={82}
          title="2. ACID Allocation Removal"
          lines={['Locks seat_allocations', 'Matching closed dates', 'Deletes overlapping slots']}
          tone="neutral"
        />
        <FlowNode
          x={580}
          y={32}
          w={265}
          h={82}
          title="3. Auto-Credit Student Wallet"
          lines={['Full Day: 100% Daily (₹180)', 'Half Day: 50% Daily (₹90)', 'Logs closure_credit row']}
          tone="emerald"
        />
        <FlowNode
          x={885}
          y={32}
          w={195}
          h={82}
          title="4. Student Wallet"
          lines={['credit_balance += X', 'Visible in /dashboard', 'Two redemption paths']}
          tone="emerald"
        />

        <path d="M 250 73 L 284 73" fill="none" className="stroke-muted-foreground" strokeWidth={1.6} markerEnd="url(#cw-arrow)" />
        <path d="M 540 73 L 574 73" fill="none" className="stroke-emerald-500" strokeWidth={1.6} markerEnd="url(#cw-arrow-emerald)" />
        <path d="M 845 73 L 879 73" fill="none" className="stroke-emerald-500" strokeWidth={1.6} markerEnd="url(#cw-arrow-emerald)" />

        {/* Path A: Checkout deduction */}
        <FlowNode
          x={40}
          y={205}
          w={320}
          h={84}
          title="Path A · Apply at Checkout"
          lines={['POST /api/bookings (use_wallet_credit)', 'Deducts min(plan.price, credit_balance)', 'Type: booking_deduction (completed)']}
          tone="emerald"
        />

        {/* Path B: Cash/UPI payout */}
        <FlowNode
          x={415}
          y={205}
          w={280}
          h={84}
          title="Path B · Request Cash / UPI Payout"
          lines={['POST /api/wallet/redeem', 'Deducts balance immediately', 'Type: refund_payout (pending_payout)']}
          tone="amber"
        />

        {/* Staff outcomes */}
        <FlowNode
          x={760}
          y={165}
          w={315}
          h={76}
          title="Staff Marks Paid (completed)"
          lines={['PATCH /api/wallet/payouts/:id', 'Cash/UPI settled externally']}
          tone="emerald"
        />
        <FlowNode
          x={760}
          y={272}
          w={315}
          h={86}
          title="Staff Rejects (rejected)"
          lines={['PATCH /api/wallet/payouts/:id', 'Atomically restores credit_balance', 'Student retains wallet funds']}
          tone="rose"
        />

        {/* Connectors from Student Wallet */}
        <path d="M 945 114 L 945 142 L 200 142 L 200 199" fill="none" className="stroke-emerald-500" strokeWidth={1.5} markerEnd="url(#cw-arrow-emerald)" />
        <path d="M 980 114 L 980 152 L 555 152 L 555 199" fill="none" className="stroke-amber-500" strokeWidth={1.5} markerEnd="url(#cw-arrow-amber)" />

        {/* Connectors from Payout queue to staff actions */}
        <path d="M 695 230 L 728 230 L 728 203 L 754 203" fill="none" className="stroke-emerald-500" strokeWidth={1.6} markerEnd="url(#cw-arrow-emerald)" />
        <path d="M 695 262 L 728 262 L 728 315 L 754 315" fill="none" className="stroke-rose-500" strokeWidth={1.6} markerEnd="url(#cw-arrow-rose)" />
      </svg>
    </DiagramFrame>
  );
}

function CloudTopologyDiagram() {
  return (
    <DiagramFrame
      title="3-Tier Production Cloud Topology"
      ariaLabel="3-tier production cloud topology diagram showing Tier 1 Presentation on Vercel Edge (Browser Client to study-space-frontend), Tier 2 Application API on Render Singapore (study-space-backend via HTTPS JSON + Bearer JWT), and Tier 3 Data, Email, and Monitoring (Managed MySQL 8 via DB_SSL=true, Resend Email API via HTTPS REST fetch, and UptimeRobot polling GET /api/health every 14 minutes)."
      caption="Decoupled Vercel Edge frontend, Render Singapore Express API with live MySQL revocation checks, Managed MySQL 8 (SSL), Resend REST recovery emails, and UptimeRobot 14-minute keep-alive probes."
      legend={[
        { label: 'Presentation (Indigo)', dotClass: 'bg-indigo-500' },
        { label: 'Application API (Sky)', dotClass: 'bg-sky-500' },
        { label: 'MySQL 8 (Emerald)', dotClass: 'bg-emerald-500' },
        { label: 'Resend Email (Amber)', dotClass: 'bg-amber-500' },
        { label: 'Monitoring (Rose)', dotClass: 'bg-rose-500' },
      ]}
    >
      <svg viewBox="0 0 1060 545" className="h-auto w-full min-w-[720px] select-none">
        <defs>
          <marker id="ct-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-muted-foreground" />
          </marker>
          <marker id="ct-arrow-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-sky-500" />
          </marker>
          <marker id="ct-arrow-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-emerald-500" />
          </marker>
          <marker id="ct-arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-amber-500" />
          </marker>
          <marker id="ct-arrow-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-rose-500" />
          </marker>
        </defs>

        {/* Tier 1 */}
        <rect x={24} y={18} width={1012} height={124} rx={12} className="fill-muted/20 stroke-border" strokeWidth={1.3} strokeDasharray="5 4" />
        <text x={42} y={38} className="fill-muted-foreground font-mono text-[10.5px] font-semibold">
          TIER 1 · PRESENTATION (VERCEL EDGE)
        </text>

        <rect x={54} y={52} width={285} height={72} rx={10} className="fill-indigo-500/12 stroke-indigo-500/50 dark:fill-indigo-500/18" strokeWidth={1.5} />
        <text x={196.5} y={81} textAnchor="middle" className="fill-indigo-800 dark:fill-indigo-200 text-[13px] font-bold">
          Browser Client
        </text>
        <text x={196.5} y={102} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">
          Student · Manager · Admin
        </text>

        <path d="M 339 88 L 414 88" fill="none" className="stroke-muted-foreground" strokeWidth={1.6} markerEnd="url(#ct-arrow)" />

        <rect x={422} y={52} width={584} height={72} rx={10} className="fill-indigo-500/12 stroke-indigo-500/50 dark:fill-indigo-500/18" strokeWidth={1.5} />
        <text x={714} y={81} textAnchor="middle" className="fill-indigo-800 dark:fill-indigo-200 text-[13px] font-bold">
          study-space-frontend
        </text>
        <text x={714} y={102} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">
          Next.js App Router · Tailwind v4 · Shadcn UI · Axios ApiClient
        </text>

        {/* Tier 1 -> Tier 2 connector */}
        <path d="M 530 124 L 530 206" fill="none" className="stroke-sky-500" strokeWidth={1.7} markerEnd="url(#ct-arrow-sky)" />
        <rect x={542} y={154} width={180} height={20} rx={5} className="fill-card stroke-border" strokeWidth={1} />
        <text x={632} y={168} textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 font-mono text-[10.5px] font-semibold">
          HTTPS JSON + Bearer JWT
        </text>

        {/* Tier 2 */}
        <rect x={24} y={186} width={1012} height={116} rx={12} className="fill-muted/20 stroke-border" strokeWidth={1.3} strokeDasharray="5 4" />
        <text x={42} y={206} className="fill-muted-foreground font-mono text-[10.5px] font-semibold">
          TIER 2 · APPLICATION API (RENDER · SINGAPORE)
        </text>

        <rect x={120} y={216} width={820} height={70} rx={10} className="fill-sky-500/12 stroke-sky-500/50 dark:fill-sky-500/18" strokeWidth={1.5} />
        <text x={530} y={244} textAnchor="middle" className="fill-sky-800 dark:fill-sky-200 text-[13px] font-bold">
          study-space-backend
        </text>
        <text x={530} y={266} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">
          Express + TypeScript · CORS_ORIGIN · Live Auth &amp; RBAC · Booking / Wallet Engine
        </text>

        {/* Tier 2 <-> Tier 3 connectors */}
        <path d="M 205 286 L 205 370" fill="none" className="stroke-emerald-500" strokeWidth={1.7} markerEnd="url(#ct-arrow-emerald)" />
        <rect x={115} y={316} width={180} height={20} rx={5} className="fill-card stroke-border" strokeWidth={1} />
        <text x={205} y={330} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 font-mono text-[10.5px] font-semibold">
          MySQL2 Pool (DB_SSL=true)
        </text>

        <path d="M 530 286 L 530 370" fill="none" className="stroke-amber-500" strokeWidth={1.7} markerEnd="url(#ct-arrow-amber)" />
        <rect x={450} y={316} width={160} height={20} rx={5} className="fill-card stroke-border" strokeWidth={1} />
        <text x={530} y={330} textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 font-mono text-[10.5px] font-semibold">
          HTTPS REST (fetch)
        </text>

        <path d="M 855 378 L 855 294" fill="none" className="stroke-rose-500" strokeWidth={1.7} markerEnd="url(#ct-arrow-rose)" />
        <rect x={785} y={316} width={140} height={20} rx={5} className="fill-card stroke-border" strokeWidth={1} />
        <text x={855} y={330} textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 font-mono text-[10.5px] font-semibold">
          GET /api/health
        </text>

        {/* Tier 3 */}
        <rect x={24} y={346} width={1012} height={176} rx={12} className="fill-muted/20 stroke-border" strokeWidth={1.3} strokeDasharray="5 4" />
        <text x={42} y={366} className="fill-muted-foreground font-mono text-[10.5px] font-semibold">
          TIER 3 · PERSISTENCE, EMAIL &amp; MONITORING
        </text>

        {/* Card 1: MySQL */}
        <rect x={54} y={378} width={300} height={122} rx={10} className="fill-emerald-500/12 stroke-emerald-500/50 dark:fill-emerald-500/18" strokeWidth={1.5} />
        <text x={204} y={408} textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-200 text-[13px] font-bold">
          Managed MySQL 8
        </text>
        <text x={204} y={434} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">
          InnoDB · 10 Tables
        </text>
        <text x={204} y={454} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">
          Row-Level Locks (FOR UPDATE)
        </text>
        <text x={204} y={474} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">
          Singapore Region · TLS
        </text>

        {/* Card 2: Resend */}
        <rect x={380} y={378} width={300} height={122} rx={10} className="fill-amber-500/12 stroke-amber-500/50 dark:fill-amber-500/18" strokeWidth={1.5} />
        <text x={530} y={408} textAnchor="middle" className="fill-amber-800 dark:fill-amber-200 text-[13px] font-bold">
          Resend Email API
        </text>
        <text x={530} y={434} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">
          15-min Reset Links
        </text>
        <text x={530} y={454} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">
          Native fetch (No SDK)
        </text>
        <text x={530} y={474} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">
          Dev Console Fallback
        </text>

        {/* Card 3: UptimeRobot */}
        <rect x={706} y={378} width={300} height={122} rx={10} className="fill-rose-500/10 stroke-rose-500/45 dark:fill-rose-500/15" strokeWidth={1.5} />
        <text x={856} y={408} textAnchor="middle" className="fill-rose-800 dark:fill-rose-200 text-[13px] font-bold">
          UptimeRobot
        </text>
        <text x={856} y={434} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">
          14-min Keep-Alive Monitor
        </text>
        <text x={856} y={454} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">
          Public /api/health Probe
        </text>
        <text x={856} y={474} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">
          Prevents Render Cold Sleep
        </text>
      </svg>
    </DiagramFrame>
  );
}

function LockOrderDiagram() {
  const steps = [
    {
      num: '1',
      table: 'pricing_plans',
      lock: 'LOCK IN SHARE MODE',
      detail: 'Verifies active plan & shift',
      box: 'fill-emerald-500/12 stroke-emerald-500/50 dark:fill-emerald-500/18',
      titleCls: 'fill-emerald-800 dark:fill-emerald-200',
      badgeCls: 'fill-emerald-500/20 stroke-emerald-500/50',
    },
    {
      num: '2',
      table: 'library_closures',
      lock: 'LOCK IN SHARE MODE',
      detail: 'Skips closures · blocks closed start',
      box: 'fill-amber-500/12 stroke-amber-500/50 dark:fill-amber-500/18',
      titleCls: 'fill-amber-800 dark:fill-amber-200',
      badgeCls: 'fill-amber-500/20 stroke-amber-500/50',
    },
    {
      num: '3',
      table: 'users',
      lock: 'FOR UPDATE (Student)',
      detail: 'Serializes user & locks wallet',
      box: 'fill-indigo-500/12 stroke-indigo-500/50 dark:fill-indigo-500/18',
      titleCls: 'fill-indigo-800 dark:fill-indigo-200',
      badgeCls: 'fill-indigo-500/20 stroke-indigo-500/50',
    },
    {
      num: '4',
      table: 'seats',
      lock: 'FOR UPDATE (Cubicle)',
      detail: 'Verifies seat is_operational',
      box: 'fill-sky-500/12 stroke-sky-500/50 dark:fill-sky-500/18',
      titleCls: 'fill-sky-800 dark:fill-sky-200',
      badgeCls: 'fill-sky-500/20 stroke-sky-500/50',
    },
    {
      num: '5',
      table: 'seat_allocations',
      lock: 'FOR UPDATE (Slots)',
      detail: 'Checks student + seat collisions',
      box: 'fill-emerald-500/12 stroke-emerald-500/50 dark:fill-emerald-500/18',
      titleCls: 'fill-emerald-800 dark:fill-emerald-200',
      badgeCls: 'fill-emerald-500/20 stroke-emerald-500/50',
    },
  ];

  return (
    <DiagramFrame
      title="Deadlock-Free Lock Acquisition Order (POST /api/bookings)"
      ariaLabel="5-step horizontal lock pipeline showing canonical table lock order: 1 pricing_plans share lock, 2 library_closures share lock, 3 users FOR UPDATE, 4 seats FOR UPDATE, 5 seat_allocations FOR UPDATE."
      caption="All booking transactions acquire MySQL row and shared locks in this fixed 1 → 5 order, eliminating circular lock waits."
      legend={[
        { label: 'Shared Read Lock', dotClass: 'bg-amber-500' },
        { label: 'Exclusive FOR UPDATE Lock', dotClass: 'bg-indigo-500' },
        { label: 'Slot Verification', dotClass: 'bg-emerald-500' },
      ]}
    >
      <svg viewBox="0 0 1120 250" className="h-auto w-full min-w-[720px] select-none">
        <defs>
          <marker id="lo-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-muted-foreground" />
          </marker>
        </defs>

        {steps.map((step, i) => {
          const x = 22 + i * 220;
          const y = 26;
          const w = 194;
          const h = 126;
          return (
            <g key={step.table}>
              <rect x={x} y={y} width={w} height={h} rx={10} className={step.box} strokeWidth={1.5} />
              <circle cx={x + 22} cy={y + 24} r={11} className={step.badgeCls} strokeWidth={1.2} />
              <text x={x + 22} y={y + 28} textAnchor="middle" className={`font-mono text-[11px] font-bold ${step.titleCls}`}>
                {step.num}
              </text>
              <text x={x + 42} y={y + 28} className={`font-mono text-[12px] font-bold ${step.titleCls}`}>
                {step.table}
              </text>
              <line x1={x + 12} y1={y + 44} x2={x + w - 12} y2={y + 44} className="stroke-border" strokeWidth={1} />
              <text x={x + w / 2} y={y + 68} textAnchor="middle" className="fill-foreground font-mono text-[10.5px] font-semibold">
                {step.lock}
              </text>
              <text x={x + w / 2} y={y + 92} textAnchor="middle" className="fill-muted-foreground text-[11px]">
                {step.detail}
              </text>
              {i < steps.length - 1 && (
                <path
                  d={`M ${x + w} ${y + h / 2} L ${x + 214} ${y + h / 2}`}
                  fill="none"
                  className="stroke-muted-foreground"
                  strokeWidth={1.6}
                  markerEnd="url(#lo-arrow)"
                />
              )}
            </g>
          );
        })}

        <rect x={22} y={178} width={1074} height={46} rx={8} className="fill-muted/40 stroke-border" strokeWidth={1.2} />
        <text x={559} y={205} textAnchor="middle" className="fill-foreground font-mono text-[11.5px] font-medium">
          Canonical Ordering Guarantee: Fixed 1 → 5 lock acquisition eliminates circular wait deadlocks under concurrent bookings.
        </text>
      </svg>
    </DiagramFrame>
  );
}

export function DocDiagram({ id }: { id: DiagramId }) {
  switch (id) {
    case 'er-schema':
      return <ErSchemaDiagram />;
    case 'app-auth-flow':
      return <AppAuthFlowDiagram />;
    case 'booking-flow':
      return <BookingFlowDiagram />;
    case 'closure-wallet-flow':
      return <ClosureWalletFlowDiagram />;
    case 'cloud-topology':
      return <CloudTopologyDiagram />;
    case 'lock-order':
      return <LockOrderDiagram />;
    case 'seq-booking-lock':
      return <SeqBookingLockDiagram />;
    case 'seq-seat-change':
      return <SeqSeatChangeDiagram />;
    case 'seq-closure-refund':
      return <SeqClosureRefundDiagram />;
    case 'seq-password-reset':
      return <SeqPasswordResetDiagram />;
  }
}
