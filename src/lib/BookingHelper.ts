/**
 * Reusable pure TypeScript utility class for currency formatting, shift labels,
 * and wallet discount calculations across booking and management views.
 */
export class BookingHelper {
  private static readonly inrFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  });

  static formatINR(amount: number | string): string {
    const num = Number(amount);
    if (!Number.isFinite(num)) return '₹0';
    return BookingHelper.inrFormatter.format(num);
  }

  static getShiftLabel(shift: string): string {
    switch (shift) {
      case 'full':
        return 'Full Day';
      case 'first_half':
        return '1st Half';
      case 'second_half':
        return '2nd Half';
      default:
        return shift;
    }
  }

  static computeWalletDiscount(
    planPrice: number,
    walletBalance: number,
    useCredit: boolean,
  ): { discount: number; payable: number } {
    const safePrice = Number.isFinite(planPrice) ? Math.max(0, planPrice) : 0;
    if (!useCredit) {
      return { discount: 0, payable: safePrice };
    }
    const safeBal = Number.isFinite(walletBalance)
      ? Math.max(0, walletBalance)
      : 0;
    const discount = Math.round(Math.min(safePrice, safeBal) * 100) / 100;
    const payable = Math.round((safePrice - discount) * 100) / 100;
    return { discount, payable };
  }
}
