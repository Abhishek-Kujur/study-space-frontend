export type CubicleStatusFilter = 'all' | 'available' | 'booked' | 'offline';
export type CubicleSortOption = 'id_asc' | 'available_first' | 'id_desc';
export type CubicleDisplayStatus = 'available' | 'booked' | 'offline';

export interface CubicleLike {
  seat_identifier: string;
  status: CubicleDisplayStatus;
}

const STATUS_PRIORITY: Record<CubicleDisplayStatus, number> = {
  available: 0,
  booked: 1,
  offline: 2,
};

/**
 * Reusable pure TypeScript utility class for cubicle/seat parsing, sorting,
 * filtering, status counts, and labels. Shared across student & admin pages.
 */
export class CubicleHelper {
  /** Extracts numeric suffix from identifiers like "C12" for natural sorting. */
  static parseNumber(identifier: string): number {
    const match = identifier.match(/\d+/);
    return match ? Number.parseInt(match[0], 10) : Number.MAX_SAFE_INTEGER;
  }

  /** Sorts cubicles naturally by identifier or availability-first. */
  static sort<T extends CubicleLike>(
    items: readonly T[],
    option: CubicleSortOption,
  ): T[] {
    const copy = [...items];
    copy.sort((a, b) => {
      const numA = CubicleHelper.parseNumber(a.seat_identifier);
      const numB = CubicleHelper.parseNumber(b.seat_identifier);
      const idCmp =
        numA !== numB
          ? numA - numB
          : a.seat_identifier.localeCompare(b.seat_identifier);

      if (option === 'id_desc') return -idCmp;
      if (option === 'available_first') {
        const statusCmp = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
        return statusCmp !== 0 ? statusCmp : idCmp;
      }
      return idCmp;
    });
    return copy;
  }

  /** Filters cubicles by display status and search query on seat_identifier. */
  static filter<T extends CubicleLike>(
    items: readonly T[],
    statusFilter: CubicleStatusFilter,
    query: string,
  ): T[] {
    const normalized = query.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (
        normalized &&
        !item.seat_identifier.toLowerCase().includes(normalized)
      ) {
        return false;
      }
      return true;
    });
  }

  /** Returns human-readable display label for a cubicle status. */
  static getStatusLabel(status: CubicleDisplayStatus): string {
    switch (status) {
      case 'available':
        return 'Available';
      case 'booked':
        return 'Booked';
      case 'offline':
        return 'Offline';
    }
  }

  /** Computes aggregate status counts for KPI summary bars. */
  static countByStatus<T extends { status: CubicleDisplayStatus }>(
    items: readonly T[],
  ): { total: number; available: number; booked: number; offline: number } {
    let available = 0;
    let booked = 0;
    let offline = 0;
    for (const item of items) {
      if (item.status === 'available') available++;
      else if (item.status === 'booked') booked++;
      else if (item.status === 'offline') offline++;
    }
    return { total: items.length, available, booked, offline };
  }
}
