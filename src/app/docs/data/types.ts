export type DiagramId =
  | 'er-schema'
  | 'app-auth-flow'
  | 'booking-flow'
  | 'closure-wallet-flow'
  | 'cloud-topology'
  | 'lock-order'
  | 'seq-booking-lock'
  | 'seq-seat-change'
  | 'seq-closure-refund'
  | 'seq-password-reset';

export type DocTabId = 'brd' | 'trd' | 'hld' | 'lld' | 'testing' | 'prompts';

export interface DocStatusBadge {
  label: string;
  tone?: 'shipped' | 'planned' | 'proposed' | 'info' | 'warning';
}

export interface DocMetadataItem {
  label: string;
  value: string;
  mono?: boolean;
  badge?: DocStatusBadge;
}

export interface DocCallout {
  variant: 'info' | 'warning' | 'note';
  title?: string;
  body: string;
  badge?: DocStatusBadge;
}

export interface DocTableCellObject {
  text: string;
  mono?: boolean;
  badge?: DocStatusBadge;
}

export type DocTableCell = string | DocTableCellObject;

export interface DocTableRow {
  cells: DocTableCell[];
  highlight?: 'none' | 'warning' | 'danger' | 'success';
}

export interface DocTable {
  caption?: string;
  headers: string[];
  rows: DocTableRow[];
}

export interface DocCodeBlock {
  title?: string;
  language?: string;
  code: string;
  badge?: DocStatusBadge;
}

export interface DocListItem {
  label?: string;
  text: string;
  badge?: DocStatusBadge;
}

export interface DocList {
  ordered?: boolean;
  title?: string;
  items: DocListItem[];
}

export interface DocPromptItem {
  id: string;
  title: string;
  phase: string;
  version: 'v1.0' | 'v2.0' | 'v3.0' | 'fix';
  orderLabel: string;
  summary: string;
  promptText: string;
  decisions: string[];
  filesTouched?: string[];
  statusBadge?: DocStatusBadge;
  defaultOpen?: boolean;
}

export type DocContentBlock =
  | { type: 'prose'; paragraphs: string[] }
  | { type: 'metadata'; items: DocMetadataItem[] }
  | { type: 'callout'; callout: DocCallout }
  | { type: 'table'; table: DocTable }
  | { type: 'code'; codeBlock: DocCodeBlock }
  | { type: 'list'; list: DocList }
  | { type: 'diagram'; diagramId: DiagramId }
  | { type: 'prompts'; groupTitle?: string; items: DocPromptItem[] }
  | {
      type: 'subsection';
      title: string;
      badge?: DocStatusBadge;
      blocks: DocContentBlock[];
    };

export interface DocSection {
  id: string;
  title: string;
  summary?: string;
  badge?: DocStatusBadge;
  blocks: DocContentBlock[];
}

export interface EngineeringDoc {
  id: DocTabId;
  title: string;
  shortTitle: string;
  subtitle: string;
  version: string;
  lastUpdated: string;
  audience: string;
  metadata?: DocMetadataItem[];
  sections: DocSection[];
}
