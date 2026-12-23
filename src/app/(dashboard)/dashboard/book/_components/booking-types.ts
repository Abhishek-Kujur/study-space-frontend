import type { CubicleDisplayStatus } from '@/lib/CubicleHelper';
import type { Duration, Seat, Shift } from '../../_components/student-types';

export interface BookingFormValues {
  duration: Duration;
  shift: Shift;
  startDate: Date | undefined;
  seatId: number | null;
  useWalletCredit: boolean;
}

export interface CubicleCardItem {
  identifier: string;
  seat_identifier: string;
  seat: Seat | undefined;
  status: CubicleDisplayStatus;
}

export interface SeatRangeBlock {
  id: string;
  label: string;
  start: number;
  end: number;
}
