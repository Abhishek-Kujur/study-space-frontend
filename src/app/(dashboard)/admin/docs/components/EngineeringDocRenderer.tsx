'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  FileCode2,
  Info,
  NotebookPen,
  Terminal,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { DocDiagram } from './Diagrams';
import type {
  DocCallout,
  DocCodeBlock,
  DocContentBlock,
  DocMetadataItem,
  DocPromptItem,
  DocSection,
  DocStatusBadge,
  DocTable,
  EngineeringDoc,
} from '../data/types';

function StatusBadge({ badge }: { badge: DocStatusBadge }) {
  const tone = badge.tone ?? 'info';
  const toneClasses: Record<NonNullable<DocStatusBadge['tone']>, string> = {
    shipped:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    planned:
      'border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300',
    proposed:
      'border-blue-500/35 bg-blue-500/10 text-blue-700 dark:text-blue-300',
    info:
      'border-border bg-muted/60 text-muted-foreground',
    warning:
      'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  };

  return (
    <Badge
      variant="outline"
      className={`text-[11px] font-medium ${toneClasses[tone]}`}
    >
      {badge.label}
    </Badge>
  );
}

/**
 * Lightweight inline formatter supporting [label](url), bare URLs, `code`, and **bold** spans without external libraries.
 */
function renderInlineText(text: string): React.ReactNode {
  const tokens = text.split(
    /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|`[^`]+`|https?:\/\/[^\s`)]+|\*\*[^*]+\*\*)/g
  );
  return tokens.map((token, idx) => {
    const mdLink = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(token);
    if (mdLink) {
      return (
        <a
          key={idx}
          href={mdLink[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
        >
          {mdLink[1]}
        </a>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.84em] text-foreground"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (/^https?:\/\/[^\s`)]+$/.test(token)) {
      return (
        <a
          key={idx}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[0.9em] text-primary underline underline-offset-4 hover:text-primary/80"
        >
          {token}
        </a>
      );
    }
    if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

function MetadataGrid({ items }: { items: DocMetadataItem[] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-border bg-muted/30 p-3.5"
        >
          <dt className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            <span>{item.label}</span>
            {item.badge && <StatusBadge badge={item.badge} />}
          </dt>
          <dd
            className={`mt-1.5 text-sm font-medium text-foreground ${
              item.mono ? 'font-mono text-xs' : ''
            }`}
          >
            {renderInlineText(item.value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CalloutBanner({ callout }: { callout: DocCallout }) {
  const styles: Record<
    DocCallout['variant'],
    { wrapper: string; icon: React.ComponentType<{ className?: string }>; iconColor: string }
  > = {
    info: {
      wrapper:
        'border-blue-500/30 bg-blue-500/5 text-foreground dark:bg-blue-500/10',
      icon: Info,
      iconColor: 'text-blue-600 dark:text-blue-400',
    },
    warning: {
      wrapper:
        'border-amber-500/40 bg-amber-500/5 text-foreground dark:bg-amber-500/10',
      icon: AlertTriangle,
      iconColor: 'text-amber-600 dark:text-amber-400',
    },
    note: {
      wrapper: 'border-border bg-muted/40 text-foreground',
      icon: NotebookPen,
      iconColor: 'text-primary',
    },
  };

  const { wrapper, icon: Icon, iconColor } = styles[callout.variant];

  return (
    <div
      role="note"
      className={`flex gap-3 rounded-xl border p-4 text-sm leading-relaxed ${wrapper}`}
    >
      <Icon className={`mt-0.5 size-4 shrink-0 ${iconColor}`} />
      <div className="min-w-0 flex-1 space-y-1">
        {(callout.title || callout.badge) && (
          <div className="flex flex-wrap items-center gap-2">
            {callout.title && (
              <p className="font-semibold text-foreground">{callout.title}</p>
            )}
            {callout.badge && <StatusBadge badge={callout.badge} />}
          </div>
        )}
        <p className="text-muted-foreground">{renderInlineText(callout.body)}</p>
      </div>
    </div>
  );
}

function CodeBlockView({ codeBlock }: { codeBlock: DocCodeBlock }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeBlock.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <FileCode2 className="size-3.5 text-muted-foreground" />
          <span className="font-mono text-xs font-medium text-foreground">
            {codeBlock.title ?? 'Snippet'}
          </span>
          {codeBlock.language && (
            <Badge variant="outline" className="font-mono text-[10px]">
              {codeBlock.language}
            </Badge>
          )}
          {codeBlock.badge && <StatusBadge badge={codeBlock.badge} />}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={handleCopy}
          aria-label="Copy code snippet"
          className="text-muted-foreground hover:text-foreground"
        >
          {copied ? (
            <>
              <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="size-3" />
              <span>Copy</span>
            </>
          )}
        </Button>
      </div>
      <pre className="overflow-x-auto bg-muted/20 p-4 font-mono text-xs leading-6 text-foreground">
        <code>{codeBlock.code}</code>
      </pre>
    </div>
  );
}

function DataTableView({ table }: { table: DocTable }) {
  const highlightClass: Record<
    NonNullable<DocTable['rows'][number]['highlight']>,
    string
  > = {
    none: '',
    warning: 'bg-amber-500/5 hover:bg-amber-500/10',
    danger: 'bg-rose-500/5 hover:bg-rose-500/10',
    success: 'bg-emerald-500/5 hover:bg-emerald-500/10',
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              {table.headers.map((header) => (
                <TableHead key={header} className="text-xs font-semibold">
                  {header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {table.rows.map((row, rowIdx) => (
              <TableRow
                key={rowIdx}
                className={highlightClass[row.highlight ?? 'none']}
              >
                {row.cells.map((cell, cellIdx) => {
                  const obj =
                    typeof cell === 'string' ? { text: cell } : cell;
                  return (
                    <TableCell
                      key={cellIdx}
                      className={`min-w-28 whitespace-normal align-top text-xs leading-5 ${
                        obj.mono
                          ? 'font-mono text-foreground'
                          : 'text-muted-foreground'
                      }`}
                    >
                      <div className="flex flex-wrap items-start gap-2">
                        <span>{renderInlineText(obj.text)}</span>
                        {obj.badge && <StatusBadge badge={obj.badge} />}
                      </div>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {table.caption && (
        <p className="border-t border-border bg-muted/20 px-4 py-2.5 text-xs text-muted-foreground">
          {renderInlineText(table.caption)}
        </p>
      )}
    </div>
  );
}

function PromptTimelineCard({ item }: { item: DocPromptItem }) {
  const [open, setOpen] = useState(Boolean(item.defaultOpen));
  const [copied, setCopied] = useState(false);

  const versionClasses: Record<DocPromptItem['version'], string> = {
    'v1.0': 'border-border bg-muted/60 text-foreground',
    'v2.0': 'border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300',
    'v3.0':
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    fix: 'border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300',
  };

  const versionLabels: Record<DocPromptItem['version'], string> = {
    'v1.0': 'v1.0 Foundation',
    'v2.0': 'v2.0 Expansion',
    'v3.0': 'v3.0 Production',
    fix: 'Bug & UI Fix',
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(item.promptText);
      setCopied(true);
      toast.success('Prompt copied to clipboard');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Could not copy prompt');
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-muted/30 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
      >
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={`font-mono text-[10px] ${versionClasses[item.version]}`}
            >
              {versionLabels[item.version]}
            </Badge>
            <Badge variant="secondary" className="font-mono text-[10px]">
              {item.orderLabel} · {item.phase}
            </Badge>
            {item.statusBadge && <StatusBadge badge={item.statusBadge} />}
          </div>
          <h4 className="text-sm font-semibold text-foreground">{item.title}</h4>
        </div>
        <span className="shrink-0 rounded-md border border-border bg-muted/40 p-1 text-muted-foreground">
          {open ? (
            <ChevronDown className="size-4" />
          ) : (
            <ChevronRight className="size-4" />
          )}
        </span>
      </button>

      {open && (
        <div className="space-y-4 border-t border-border bg-muted/20 px-4 py-4 text-xs">
          {item.summary && (
            <p className="text-xs leading-5 text-muted-foreground">
              {renderInlineText(item.summary)}
            </p>
          )}

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-muted-foreground">
                <Terminal className="size-3.5" /> Verbatim Prompt
              </p>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={handleCopyPrompt}
                aria-label={`Copy prompt for ${item.title}`}
                className="gap-1.5"
              >
                {copied ? (
                  <>
                    <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3" />
                    <span>Copy Prompt</span>
                  </>
                )}
              </Button>
            </div>
            <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed rounded-md border border-border bg-muted/40 p-4 max-h-[480px] overflow-y-auto text-foreground">
              {item.promptText}
            </pre>
          </div>

          {item.decisions.length > 0 && (
            <div>
              <p className="mb-1.5 font-semibold uppercase tracking-wider text-muted-foreground">
                Key Decisions &amp; Outcomes
              </p>
              <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                {item.decisions.map((decision, idx) => (
                  <li key={idx} className="leading-5">
                    {renderInlineText(decision)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {item.filesTouched && item.filesTouched.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="mr-1 font-medium text-muted-foreground">
                Artifacts:
              </span>
              {item.filesTouched.map((file) => (
                <code
                  key={file}
                  className="rounded border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-foreground"
                >
                  {file}
                </code>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function renderContentBlock(block: DocContentBlock, key: string | number) {
  switch (block.type) {
    case 'prose':
      if (!block.paragraphs?.length) return null;
      return (
        <div key={key} className="space-y-3 text-sm leading-7 text-muted-foreground">
          {block.paragraphs.map((paragraph, idx) => (
            <p key={idx}>{renderInlineText(paragraph)}</p>
          ))}
        </div>
      );

    case 'metadata':
      if (!block.items?.length) return null;
      return <MetadataGrid key={key} items={block.items} />;

    case 'callout':
      if (!block.callout) return null;
      return <CalloutBanner key={key} callout={block.callout} />;

    case 'table':
      if (!block.table?.headers?.length) return null;
      return <DataTableView key={key} table={block.table} />;

    case 'code':
      if (!block.codeBlock?.code) return null;
      return <CodeBlockView key={key} codeBlock={block.codeBlock} />;

    case 'diagram':
      if (!block.diagramId) return null;
      return <DocDiagram key={key} id={block.diagramId} />;

    case 'list': {
      if (!block.list?.items?.length) return null;
      const ListTag = block.list.ordered ? 'ol' : 'ul';
      return (
        <div key={key} className="space-y-2">
          {block.list.title && (
            <h4 className="text-sm font-semibold text-foreground">
              {block.list.title}
            </h4>
          )}
          <ListTag
            className={`${
              block.list.ordered ? 'list-decimal' : 'list-disc'
            } space-y-2 pl-5 text-sm leading-6 text-muted-foreground`}
          >
            {block.list.items.map((item, idx) => (
              <li key={idx}>
                <span className="inline-flex flex-wrap items-center gap-2">
                  <span>
                    {item.label && (
                      <strong className="font-semibold text-foreground">
                        {item.label}:{' '}
                      </strong>
                    )}
                    {renderInlineText(item.text)}
                  </span>
                  {item.badge && <StatusBadge badge={item.badge} />}
                </span>
              </li>
            ))}
          </ListTag>
        </div>
      );
    }

    case 'prompts':
      if (!block.items?.length) return null;
      return (
        <div key={key} className="space-y-3">
          {block.groupTitle && (
            <h4 className="text-sm font-semibold text-foreground">
              {block.groupTitle}
            </h4>
          )}
          <div className="space-y-2.5">
            {block.items.map((item) => (
              <PromptTimelineCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      );

    case 'subsection':
      if (!block.blocks?.length) return null;
      return (
        <div
          key={key}
          className="space-y-4 rounded-xl border border-border bg-muted/20 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold tracking-tight text-foreground">
              {block.title}
            </h3>
            {block.badge && <StatusBadge badge={block.badge} />}
          </div>
          <div className="space-y-4">
            {block.blocks.map((nested, idx) =>
              renderContentBlock(nested, `${key}-sub-${idx}`)
            )}
          </div>
        </div>
      );
  }
}

function SectionRenderer({ section }: { section: DocSection }) {
  return (
    <section
      id={section.id}
      aria-labelledby={`${section.id}-heading`}
      className="scroll-mt-24 space-y-5"
    >
      <Card className="rounded-2xl border border-border shadow-xs">
        <CardHeader className="border-b border-border/60 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle
              id={`${section.id}-heading`}
              className="text-xl font-semibold tracking-tight text-foreground"
            >
              {section.title}
            </CardTitle>
            {section.badge && <StatusBadge badge={section.badge} />}
          </div>
          {section.summary && (
            <CardDescription className="text-sm leading-relaxed">
              {renderInlineText(section.summary)}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-5 pt-5">
          {section.blocks.map((block, idx) =>
            renderContentBlock(block, `${section.id}-b-${idx}`)
          )}
        </CardContent>
      </Card>
    </section>
  );
}

export function EngineeringDocRenderer({ doc }: { doc: EngineeringDoc }) {
  return (
    <div className="space-y-8">
      <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="font-mono text-xs">
            {doc.shortTitle}
          </Badge>
          <Badge variant="outline" className="font-mono text-xs">
            {doc.version}
          </Badge>
          <span className="text-xs text-muted-foreground">
            Updated {doc.lastUpdated} · Audience: {doc.audience}
          </span>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {doc.title}
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {renderInlineText(doc.subtitle)}
          </p>
        </div>
        {doc.metadata && doc.metadata.length > 0 && (
          <div className="pt-2">
            <MetadataGrid items={doc.metadata} />
          </div>
        )}
      </div>

      <div className="space-y-6">
        {doc.sections.map((section) => (
          <SectionRenderer key={section.id} section={section} />
        ))}
      </div>
    </div>
  );
}
