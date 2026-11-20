import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Store,
  Users,
  XCircle,
} from 'lucide-react';
import { CampusShop } from '../data/campusShops';
import { BookingStatus, RestaurantBooking } from '../types/booking';

interface VendorViewProps {
  shops: CampusShop[];
  bookings: RestaurantBooking[];
  onUpdateStatus: (bookingId: string, status: BookingStatus) => void;
}

export const VendorView: React.FC<VendorViewProps> = ({
  shops,
  bookings,
  onUpdateStatus,
}) => {
  const [selectedShopId, setSelectedShopId] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'active' | 'all'>('active');

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (selectedShopId !== 'all' && b.shopId !== selectedShopId) return false;
      if (statusFilter === 'active') {
        return b.status === 'confirmed' || b.status === 'ready';
      }
      return true;
    });
  }, [bookings, selectedShopId, statusFilter]);

  const activeTotalInr = useMemo(
    () =>
      filteredBookings
        .filter((b) => b.status !== 'cancelled')
        .reduce((sum, b) => sum + b.totalInr, 0),
    [filteredBookings]
  );

  return (
    <div className="space-y-5">
      <section className="rounded-[28px] bg-[var(--accent-purple)] text-white p-5 sm:p-6 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-200">
              Restaurant Partner Console
            </span>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
              Incoming Bookings
            </h1>
            <p className="mt-0.5 text-xs text-white/85">
              Mark orders ready at counter, seat dine-in guests, or complete passes.
            </p>
          </div>
          <div className="text-right shrink-0">
            <span className="font-mono-nums text-xl font-extrabold block">
              ₹{activeTotalInr}
            </span>
            <span className="text-[10px] text-purple-200 uppercase">
              {filteredBookings.length} passes
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedShopId('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
              selectedShopId === 'all'
                ? 'bg-white text-[#09090B]'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            All Stalls
          </button>
          {shops.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedShopId(s.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors truncate max-w-[170px] ${
                selectedShopId === s.id
                  ? 'bg-white text-[#09090B]'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </section>

      <div className="flex items-center gap-2">
        {(['active', 'all'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`min-h-[38px] px-4 rounded-full text-xs font-bold border transition-colors ${
              statusFilter === tab
                ? 'bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] border-transparent'
                : 'bg-[var(--surface-card)] text-[var(--ink-primary)] border-[var(--hairline)]'
            }`}
          >
            {tab === 'active' ? 'Active Queue' : 'All History'}
          </button>
        ))}
      </div>

      {filteredBookings.length === 0 ? (
        <div className="rounded-[26px] bg-[var(--surface-card)] border border-[var(--hairline)] p-8 text-center">
          <Store className="w-8 h-8 mx-auto text-[var(--accent-purple-bright)]" />
          <p className="mt-3 text-sm font-bold text-[var(--ink-primary)]">
            No bookings in this queue yet.
          </p>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Create a test booking from Dining to see it appear live here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((b) => (
            <article
              key={b.id}
              className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--hairline)] p-4 shadow-2xs space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono-nums text-base font-extrabold text-[var(--ink-primary)]">
                    {b.code}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[var(--accent-purple-soft)] text-[var(--accent-purple-text)] text-[10px] font-bold uppercase">
                    {b.type === 'dine-in' ? 'Dine-in' : 'Pickup'}
                  </span>
                </div>
                <span className="text-xs font-extrabold uppercase text-[var(--accent-purple-text)]">
                  {b.status}
                </span>
              </div>

              <div className="text-xs text-[var(--ink-secondary)] flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-bold text-[var(--ink-primary)]">{b.shopName}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {b.slot}
                </span>
                {b.type === 'dine-in' && (
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {b.partySize} guests
                  </span>
                )}
                {b.totalInr > 0 && (
                  <span className="font-mono-nums font-bold text-[var(--ink-primary)]">
                    ₹{b.totalInr} ({b.paymentMethod.toUpperCase()})
                  </span>
                )}
              </div>

              {b.items.length > 0 && (
                <ul className="text-xs text-[var(--ink-primary)] space-y-1 border-t border-[var(--hairline)] pt-2">
                  {b.items.map((it) => (
                    <li key={it.id} className="flex justify-between">
                      <span>
                        {it.qty}× {it.name}
                      </span>
                      <span className="font-mono-nums text-[var(--ink-secondary)]">
                        ₹{it.priceInr * it.qty}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {b.note && (
                <p className="text-xs bg-[var(--surface-tile)] rounded-xl px-3 py-2 text-[var(--ink-secondary)]">
                  Note: {b.note}
                </p>
              )}

              {(b.status === 'confirmed' || b.status === 'ready') && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {b.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(b.id, 'ready')}
                      className="min-h-[38px] px-4 rounded-full bg-[var(--accent-purple)] text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Mark Ready</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(b.id, 'completed')}
                    className="min-h-[38px] px-4 rounded-full bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] text-xs font-extrabold inline-flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Complete</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(b.id, 'cancelled')}
                    className="min-h-[38px] px-3.5 rounded-full border border-[var(--hairline)] text-xs font-bold text-[var(--ink-secondary)] hover:text-red-500 inline-flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
