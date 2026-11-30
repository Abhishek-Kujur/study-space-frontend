'use client';

import * as React from 'react';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export type SortDirection = 'asc' | 'desc' | null;

export interface DataTableSortState {
  key: string;
  direction: Exclude<SortDirection, null>;
}

export interface DataTableColumn<T> {
  key: string;
  header: string;
  sortable?: boolean;
  sortAccessor?: (row: T) => string | number | Date | null | undefined;
  render: (row: T) => React.ReactNode;
  headerClassName?: string;
  cellClassName?: string;
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  getRowKey: (row: T, index: number) => string | number;
  loading?: boolean;
  loadingText?: string;
  emptyText?: string;
  maxHeightClassName?: string;
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  manualPagination?: boolean;
  page?: number;
  pageSize?: number;
  totalItems?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  sortState?: DataTableSortState | null;
  onSortChange?: (nextSort: DataTableSortState | null) => void;
  renderMobileCard?: (row: T, index: number) => React.ReactNode;
  className?: string;
}

function toComparableValue(value: unknown): string | number | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) {
    const time = value.getTime();
    return Number.isNaN(time) ? null : time;
  }
  if (typeof value === 'number') {
    return Number.isNaN(value) ? null : value;
  }
  if (typeof value === 'boolean') return value ? 1 : 0;
  return String(value);
}

function compareValues(a: unknown, b: unknown): number {
  const va = toComparableValue(a);
  const vb = toComparableValue(b);
  if (va === null && vb === null) return 0;
  if (va === null) return 1;
  if (vb === null) return -1;
  if (typeof va === 'number' && typeof vb === 'number') {
    return va - vb;
  }
  return String(va).localeCompare(String(vb), undefined, {
    numeric: true,
    sensitivity: 'base',
  });
}

export function DataTable<T>({
  data,
  columns,
  getRowKey,
  loading = false,
  loadingText = 'Loading records…',
  emptyText = 'No records found.',
  maxHeightClassName = 'max-h-[440px]',
  defaultPageSize = 25,
  pageSizeOptions = [10, 25, 50, 100],
  manualPagination = false,
  page,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
  sortState,
  onSortChange,
  renderMobileCard,
  className,
}: DataTableProps<T>) {
  const [internalPage, setInternalPage] = useState(1);
  const [internalPageSize, setInternalPageSize] = useState(defaultPageSize);
  const [internalSort, setInternalSort] = useState<DataTableSortState | null>(null);

  const activeSort = sortState !== undefined ? sortState : internalSort;
  const activePageSize = manualPagination
    ? (pageSize ?? defaultPageSize)
    : internalPageSize;

  const sortedData = useMemo(() => {
    if (!activeSort) return data;
    if (manualPagination && onSortChange) return data;

    const column = columns.find((col) => col.key === activeSort.key);
    if (!column) return data;

    const factor = activeSort.direction === 'asc' ? 1 : -1;
    return data
      .slice()
      .sort((a, b) => {
        const valA = column.sortAccessor
          ? column.sortAccessor(a)
          : (a as Record<string, unknown>)[column.key];
        const valB = column.sortAccessor
          ? column.sortAccessor(b)
          : (b as Record<string, unknown>)[column.key];
        return compareValues(valA, valB) * factor;
      });
  }, [data, columns, activeSort, manualPagination, onSortChange]);

  const total = manualPagination ? (totalItems ?? data.length) : sortedData.length;
  const totalPages = Math.max(1, Math.ceil(total / activePageSize));
  const rawPage = manualPagination ? (page ?? 1) : internalPage;
  const currentPage = Math.min(Math.max(1, rawPage), totalPages);

  const [pageInput, setPageInput] = useState(String(currentPage));

  useEffect(() => {
    setPageInput(String(currentPage));
  }, [currentPage]);

  const visibleRows = useMemo(() => {
    if (manualPagination) return sortedData;
    const start = (currentPage - 1) * activePageSize;
    return sortedData.slice(start, start + activePageSize);
  }, [manualPagination, sortedData, currentPage, activePageSize]);

  const handleSortClick = (column: DataTableColumn<T>) => {
    if (!column.sortable) return;
    let nextSort: DataTableSortState | null;
    if (!activeSort || activeSort.key !== column.key) {
      nextSort = { key: column.key, direction: 'asc' };
    } else if (activeSort.direction === 'asc') {
      nextSort = { key: column.key, direction: 'desc' };
    } else {
      nextSort = null;
    }

    if (onSortChange) {
      onSortChange(nextSort);
    } else {
      setInternalSort(nextSort);
    }
    if (!manualPagination) {
      setInternalPage(1);
    }
  };

  const handlePageSelect = (nextPage: number) => {
    const bounded = Math.min(Math.max(1, nextPage), totalPages);
    setPageInput(String(bounded));
    if (manualPagination) {
      onPageChange?.(bounded);
    } else {
      setInternalPage(bounded);
    }
  };

  const handlePageSizeSelect = (nextSize: number) => {
    setPageInput('1');
    if (manualPagination) {
      onPageSizeChange?.(nextSize);
      onPageChange?.(1);
    } else {
      setInternalPageSize(nextSize);
      setInternalPage(1);
    }
  };

  const commitPageJump = () => {
    const trimmed = pageInput.trim();
    if (!trimmed) {
      setPageInput(String(currentPage));
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed) || Number.isNaN(parsed)) {
      setPageInput(String(currentPage));
      return;
    }
    const clamped = Math.min(Math.max(1, parsed), totalPages);
    setPageInput(String(clamped));
    if (clamped !== currentPage) {
      handlePageSelect(clamped);
    }
  };

  const startItem = total === 0 ? 0 : (currentPage - 1) * activePageSize + 1;
  const endItem = total === 0 ? 0 : Math.min(currentPage * activePageSize, total);

  return (
    <div className={cn('space-y-3', className)}>
      {renderMobileCard && (
        <div className='space-y-3 md:hidden'>
          {loading ? (
            <div className='rounded-lg border bg-card p-6 text-center text-sm text-muted-foreground'>
              {loadingText}
            </div>
          ) : visibleRows.length === 0 ? (
            <div className='rounded-lg border bg-card p-6 text-center text-sm text-muted-foreground'>
              {emptyText}
            </div>
          ) : (
            visibleRows.map((row, index) => (
              <div key={getRowKey(row, index)}>
                {renderMobileCard(row, index)}
              </div>
            ))
          )}
        </div>
      )}
      <div
        className={cn(
          'overflow-hidden rounded-lg border bg-card',
          renderMobileCard && 'hidden md:block',
        )}
      >
        <Table containerClassName={cn('overflow-y-auto', maxHeightClassName)}>
          <TableHeader className='sticky top-0 z-20 border-b border-border bg-card shadow-[0_1px_0_0_var(--border)] [&_th]:bg-card'>
            <TableRow className='hover:bg-card'>
              {columns.map((column) => {
                const isSorted = activeSort?.key === column.key;
                const dir = isSorted ? activeSort.direction : null;
                return (
                  <TableHead
                    key={column.key}
                    className={cn('h-10 bg-card text-xs font-semibold text-muted-foreground', column.headerClassName)}
                  >
                    {column.sortable ? (
                      <button
                        type='button'
                        onClick={() => handleSortClick(column)}
                        className='inline-flex items-center gap-1.5 rounded px-1 py-0.5 text-left font-semibold text-foreground/80 transition-colors hover:bg-muted hover:text-foreground'
                      >
                        <span>{column.header}</span>
                        {dir === 'asc' ? (
                          <ArrowUp className='size-3.5 text-primary' />
                        ) : dir === 'desc' ? (
                          <ArrowDown className='size-3.5 text-primary' />
                        ) : (
                          <ArrowUpDown className='size-3.5 opacity-50' />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className='py-10 text-center text-sm text-muted-foreground'
                >
                  {loadingText}
                </TableCell>
              </TableRow>
            ) : visibleRows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className='py-10 text-center text-sm text-muted-foreground'
                >
                  {emptyText}
                </TableCell>
              </TableRow>
            ) : (
              visibleRows.map((row, index) => (
                <TableRow key={getRowKey(row, index)}>
                  {columns.map((column) => (
                    <TableCell
                      key={column.key}
                      className={cn('py-2.5 text-sm', column.cellClassName)}
                    >
                      {column.render(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className='flex flex-col items-center justify-between gap-3 text-xs text-muted-foreground sm:flex-row'>
        <div className='flex flex-wrap items-center gap-2'>
          <label className='flex items-center gap-2'>
            <span>Rows per page</span>
            <select
              aria-label='Rows per page'
              value={activePageSize}
              onChange={(event) => handlePageSizeSelect(Number(event.target.value))}
              className='h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground'
            >
              {pageSizeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <span>
            Showing {startItem}–{endItem} of {total}
          </span>
        </div>

        <div className='flex flex-wrap items-center justify-center gap-1.5'>
          <Button
            type='button'
            size='sm'
            variant='outline'
            aria-label='First page'
            title='First page'
            disabled={loading || currentPage <= 1}
            onClick={() => handlePageSelect(1)}
            className='min-h-9 gap-1 px-2.5'
          >
            <ChevronsLeft className='size-3.5' />
            <span className='hidden sm:inline'>First</span>
          </Button>
          <Button
            type='button'
            size='sm'
            variant='outline'
            aria-label='Previous page'
            title='Previous page'
            disabled={loading || currentPage <= 1}
            onClick={() => handlePageSelect(currentPage - 1)}
            className='min-h-9 gap-1 px-2.5'
          >
            <ChevronLeft className='size-3.5' />
            <span className='hidden sm:inline'>Previous</span>
          </Button>

          <div className='flex items-center gap-1.5 px-1'>
            <span>Page</span>
            <input
              type='number'
              min={1}
              max={totalPages}
              aria-label='Go to page'
              value={pageInput}
              disabled={loading || total === 0}
              onChange={(event) => setPageInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  commitPageJump();
                }
              }}
              onBlur={commitPageJump}
              className='h-9 w-16 rounded-md border border-input bg-background px-2 text-center text-xs text-foreground tabular-nums'
            />
            <span>of {totalPages}</span>
          </div>

          <Button
            type='button'
            size='sm'
            variant='outline'
            aria-label='Next page'
            title='Next page'
            disabled={loading || currentPage >= totalPages}
            onClick={() => handlePageSelect(currentPage + 1)}
            className='min-h-9 gap-1 px-2.5'
          >
            <span className='hidden sm:inline'>Next</span>
            <ChevronRight className='size-3.5' />
          </Button>
          <Button
            type='button'
            size='sm'
            variant='outline'
            aria-label='Last page'
            title='Last page'
            disabled={loading || currentPage >= totalPages}
            onClick={() => handlePageSelect(totalPages)}
            className='min-h-9 gap-1 px-2.5'
          >
            <span className='hidden sm:inline'>Last</span>
            <ChevronsRight className='size-3.5' />
          </Button>
        </div>
      </div>
    </div>
  );
}
