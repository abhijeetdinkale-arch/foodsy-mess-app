export type BookingType = 'dine-in' | 'pickup';
export type BookingStatus = 'confirmed' | 'ready' | 'completed' | 'cancelled';
export type PaymentMethod = 'counter' | 'upi';

export interface BookingItemSummary {
  id: string;
  name: string;
  priceInr: number;
  qty: number;
}

export interface RestaurantBooking {
  id: string;
  code: string;
  shopId: string;
  shopName: string;
  shopLocation: string;
  shopImage: string;
  shopUpiId?: string;
  type: BookingType;
  slot: string;
  partySize: number;
  items: BookingItemSummary[];
  totalInr: number;
  paymentMethod: PaymentMethod;
  note?: string;
  status: BookingStatus;
  createdAt: string;
}

export function buildUpiPayUrl(
  upiId: string,
  payeeName: string,
  amountInr: number,
  bookingCode: string
): string {
  const params = new URLSearchParams({
    pa: upiId,
    pn: payeeName,
    am: amountInr.toFixed(2),
    cu: 'INR',
    tn: `Foodsy ${bookingCode}`,
  });
  return `upi://pay?${params.toString()}`;
}
