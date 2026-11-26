'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import toast from 'react-hot-toast';
import { AlertTriangle, Check, Copy, GitBranch } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface MermaidDiagramProps {
  title: string;
  chart: string;
  caption?: string;
}

function buildThemeConfig(isDark: boolean) {
  const themeVariables = isDark
    ? {
        darkMode: true,
        background: 'transparent',
        fontSize: '12px',
        fontFamily:
          'var(--font-geist-sans), var(--font-sans), ui-sans-serif, system-ui, sans-serif',
        primaryColor: '#0f172a',
        primaryBorderColor: '#334155',
        primaryTextColor: '#f8fafc',
        lineColor: '#94a3b8',
        clusterBkg: '#0f172a',
        clusterBorder: '#334155',
        edgeLabelBackground: '#1e293b',
        actorBkg: '#1e293b',
        actorBorder: '#818cf8',
        actorTextColor: '#f8fafc',
        signalColor: '#94a3b8',
        signalTextColor: '#f8fafc',
        noteBkgColor: '#451a03',
        noteBorderColor: '#f59e0b',
        noteTextColor: '#fef3c7',
      }
    : {
        darkMode: false,
        background: 'transparent',
        fontSize: '12px',
        fontFamily:
          'var(--font-geist-sans), var(--font-sans), ui-sans-serif, system-ui, sans-serif',
        primaryColor: '#ffffff',
        primaryBorderColor: '#cbd5e1',
        primaryTextColor: '#0f172a',
        lineColor: '#64748b',
        clusterBkg: '#f8fafc',
        clusterBorder: '#cbd5e1',
        edgeLabelBackground: '#ffffff',
        actorBkg: '#f8fafc',
        actorBorder: '#6366f1',
        actorTextColor: '#0f172a',
        signalColor: '#475569',
        signalTextColor: '#0f172a',
        noteBkgColor: '#fef3c7',
        noteBorderColor: '#f59e0b',
        noteTextColor: '#78350f',
      };

  const themeCSS = isDark
    ? `
      .node rect, .node polygon, .node circle { rx: 8px; ry: 8px; stroke-width: 1.5px; }
      .cluster rect { rx: 10px; ry: 10px; stroke-dasharray: 4 3; stroke-width: 1.25px; }
      .cluster-label text, .cluster-label tspan { font-size: 11px !important; font-weight: 600 !important; fill: #94a3b8 !important; }
      .edgeLabel, .edgeLabel text, .edgeLabel tspan { font-size: 11px !important; fill: #cbd5e1 !important; }
      .actor { rx: 8px; ry: 8px; stroke-width: 1.5px; }
      .messageText { font-size: 12px !important; }
      .noteText { font-size: 11px !important; }
      .nodeClient rect { fill: #1e1b4b !important; stroke: #818cf8 !important; }
      .nodeClient text, .nodeClient tspan { fill: #e0e7ff !important; }
      .nodeApi rect { fill: #0c4a6e !important; stroke: #38bdf8 !important; }
      .nodeApi text, .nodeApi tspan { fill: #e0f2fe !important; }
      .nodeDb rect { fill: #064e3b !important; stroke: #34d399 !important; }
      .nodeDb text, .nodeDb tspan { fill: #d1fae5 !important; }
      .nodeEmail rect { fill: #451a03 !important; stroke: #fbbf24 !important; }
      .nodeEmail text, .nodeEmail tspan { fill: #fef3c7 !important; }
      .nodeMonitor rect { fill: #1e293b !important; stroke: #94a3b8 !important; }
      .nodeMonitor text, .nodeMonitor tspan { fill: #f1f5f9 !important; }
    `
    : `
      .node rect, .node polygon, .node circle { rx: 8px; ry: 8px; stroke-width: 1.5px; }
      .cluster rect { rx: 10px; ry: 10px; stroke-dasharray: 4 3; stroke-width: 1.25px; }
      .cluster-label text, .cluster-label tspan { font-size: 11px !important; font-weight: 600 !important; fill: #475569 !important; }
      .edgeLabel, .edgeLabel text, .edgeLabel tspan { font-size: 11px !important; fill: #334155 !important; }
      .actor { rx: 8px; ry: 8px; stroke-width: 1.5px; }
      .messageText { font-size: 12px !important; }
      .noteText { font-size: 11px !important; }
      .nodeClient rect { fill: #eef2ff !important; stroke: #6366f1 !important; }
      .nodeClient text, .nodeClient tspan { fill: #1e1b4b !important; }
      .nodeApi rect { fill: #f0f9ff !important; stroke: #0284c7 !important; }
      .nodeApi text, .nodeApi tspan { fill: #0c4a6e !important; }
      .nodeDb rect { fill: #ecfdf5 !important; stroke: #10b981 !important; }
      .nodeDb text, .nodeDb tspan { fill: #064e3b !important; }
      .nodeEmail rect { fill: #fffbeb !important; stroke: #f59e0b !important; }
      .nodeEmail text, .nodeEmail tspan { fill: #78350f !important; }
      .nodeMonitor rect { fill: #f8fafc !important; stroke: #64748b !important; }
      .nodeMonitor text, .nodeMonitor tspan { fill: #1e293b !important; }
    `;

  return { themeVariables, themeCSS };
}

export function MermaidDiagram({ title, chart, caption }: MermaidDiagramProps) {
  const { resolvedTheme } = useTheme();
  const rawId = useId();
  const safeId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const renderSeqRef = useRef(0);
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function renderChart() {
      try {
        setError(null);
        await document.fonts?.ready;
        const mermaid = (await import('mermaid')).default;
        const isDark = resolvedTheme === 'dark';
        const { themeVariables, themeCSS } = buildThemeConfig(isDark);

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          fontFamily:
            'var(--font-geist-sans), var(--font-sans), ui-sans-serif, system-ui, sans-serif',
          flowchart: {
            htmlLabels: false,
            curve: 'basis',
            nodeSpacing: 44,
            rankSpacing: 52,
            padding: 14,
            useMaxWidth: true,
          },
          sequence: {
            actorMargin: 48,
            messageMargin: 34,
            boxMargin: 10,
            noteMargin: 10,
            mirrorActors: false,
            useMaxWidth: true,
            actorFontSize: 12,
            messageFontSize: 12,
            noteFontSize: 11,
          },
          themeVariables,
          themeCSS,
        });

        renderSeqRef.current += 1;
        const renderId = `${safeId}-${isDark ? 'dark' : 'light'}-${renderSeqRef.current}`;
        const { svg: renderedSvg } = await mermaid.render(renderId, chart);
        if (!cancelled) {
          setSvg(renderedSvg);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to render Mermaid diagram.'
          );
        }
      }
    }

    renderChart();
    return () => {
      cancelled = true;
    };
  }, [chart, resolvedTheme, safeId]);

  const handleCopySource = async () => {
    try {
      await navigator.clipboard.writeText(chart);
      setCopied(true);
      toast.success('Mermaid source copied');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Could not copy Mermaid source');
    }
  };

  return (
    <figure
      role="img"
      aria-label={title}
      className="overflow-hidden rounded-xl border border-border bg-card shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <GitBranch className="size-3.5 text-muted-foreground" />
          <span className="text-xs font-semibold tracking-tight text-foreground">
            {title}
          </span>
          <Badge variant="outline" className="font-mono text-[10px]">
            Mermaid
          </Badge>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={handleCopySource}
          aria-label={`Copy Mermaid source for ${title}`}
          className="gap-1.5 text-muted-foreground hover:text-foreground"
        >
          {copied ? (
            <>
              <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="size-3" />
              <span>Copy Source</span>
            </>
          )}
        </Button>
      </div>

      {error ? (
        <div className="space-y-3 p-4">
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-foreground"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-semibold">Mermaid diagram render fallback</p>
              <p className="mt-0.5 text-muted-foreground">{error}</p>
            </div>
          </div>
          <pre className="overflow-x-auto rounded-lg border border-border bg-muted/30 p-3 font-mono text-xs leading-6 text-foreground">
            <code>{chart}</code>
          </pre>
        </div>
      ) : (
        <div className="m-3 overflow-x-auto rounded-md border border-border bg-muted/20 p-4 [&_svg]:mx-auto [&_svg]:max-w-full [&_svg]:h-auto">
          {svg ? (
            <div dangerouslySetInnerHTML={{ __html: svg }} />
          ) : (
            <div className="flex h-32 items-center justify-center text-xs text-muted-foreground">
              Rendering diagram…
            </div>
          )}
        </div>
      )}

      {caption && (
        <figcaption className="border-t border-border bg-muted/20 px-4 py-2.5 text-xs text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
