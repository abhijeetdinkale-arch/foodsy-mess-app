import React from 'react';
import {
  CalendarCheck,
  Clock,
  MapPin,
  Store,
  Users,
  UtensilsCrossed,
  XCircle,
} from 'lucide-react';
import { BookingStatus, RestaurantBooking, buildUpiPayUrl } from '../types/booking';
import { getDishPhotoSrc } from './DishArtwork';

interface BookingsViewProps {
  bookings: RestaurantBooking[];
  onCancelBooking: (bookingId: string) => void;
  onOpenShop: (shopId: string) => void;
  onBrowseShops: () => void;
}

const STATUS_BADGE: Record<BookingStatus, { label: string; className: string }> = {
  confirmed: {
    label: 'Confirmed',
    className: 'bg-[var(--status-open-bg)] text-[var(--status-open-ink)]',
  },
  ready: {
    label: 'Ready at Counter',
    className: 'bg-[var(--accent-purple)] text-white',
  },
  completed: {
    label: 'Completed',
    className: 'bg-[var(--surface-tile)] text-[var(--ink-secondary)]',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-[var(--surface-tile)] text-[var(--ink-secondary)]',
  },
};

export const BookingsView: React.FC<BookingsViewProps> = ({
  bookings,
  onCancelBooking,
  onOpenShop,
  onBrowseShops,
}) => {
  if (bookings.length === 0) {
    return (
      <div className="rounded-[28px] bg-[var(--surface-card)] border border-[var(--hairline)] p-8 text-center shadow-2xs">
        <div className="w-14 h-14 mx-auto rounded-full bg-[var(--accent-purple-soft)] text-[var(--accent-purple-text)] flex items-center justify-center">
          <CalendarCheck className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-extrabold text-[var(--ink-primary)] tracking-tight">
          No Table or Pickup Bookings Yet
        </h2>
        <p className="mt-1.5 text-sm text-[var(--ink-secondary)] max-w-sm mx-auto">
          Browse campus restaurants, pick dishes or a table slot, and book directly—pay at the counter, zero delivery wait.
        </p>
        <button
          type="button"
          onClick={onBrowseShops}
          className="mt-5 min-h-[44px] px-6 rounded-full bg-[var(--accent-amoled)] hover:bg-[var(--accent-amoled-hover)] text-[var(--accent-amoled-ink)] text-xs font-extrabold transition-colors"
        >
          Explore Campus Dining
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--ink-primary)] tracking-tight">
            My Bookings
          </h1>
          <p className="text-xs text-[var(--ink-secondary)]">
            Show your booking code at the restaurant counter.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--hairline)] text-xs font-mono-nums font-bold text-[var(--ink-primary)]">
          {bookings.length} total
        </span>
      </div>

      <div className="space-y-3.5">
        {bookings.map((b) => {
          const isActive = b.status === 'confirmed' || b.status === 'ready';
          const badge = STATUS_BADGE[b.status] || STATUS_BADGE.confirmed;
          const createdDate = new Intl.DateTimeFormat(undefined, {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          }).format(new Date(b.createdAt));

          return (
            <article
              key={b.id}
              className="rounded-[26px] bg-[var(--surface-card)] border border-[var(--hairline)] p-4 sm:p-5 shadow-2xs space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono-nums text-base font-extrabold text-[var(--ink-primary)] tracking-tight">
                    {b.code}
                  </span>
                  <p className="text-[11px] text-[var(--ink-secondary)] mt-0.5">
                    Booked {createdDate}
                  </p>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${badge.className}`}
                >
                  {badge.label}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2.5 border-t border-[var(--hairline)] text-xs">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[var(--ink-secondary)] block">
                    Restaurant
                  </span>
                  <span className="font-bold text-[var(--ink-primary)] inline-flex items-center gap-1 mt-0.5">
                    <Store className="w-3.5 h-3.5 text-[var(--accent-purple-bright)] shrink-0" />
                    <span className="truncate">{b.shopName}</span>
                  </span>
                </div>

                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[var(--ink-secondary)] block">
                    Slot &amp; Mode
                  </span>
                  <span className="font-bold text-[var(--ink-primary)] inline-flex items-center gap-1 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-[var(--accent-purple-bright)] shrink-0" />
                    <span>
                      {b.type === 'dine-in' ? 'Dine-in' : 'Pickup'} · {b.slot}
                    </span>
                  </span>
                </div>

                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[var(--ink-secondary)] block">
                    Location
                  </span>
                  <span className="text-[var(--ink-secondary)] inline-flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span className="truncate">{b.shopLocation}</span>
                  </span>
                </div>

                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[var(--ink-secondary)] block">
                    {b.type === 'dine-in' ? 'Table Size' : 'Pay at Counter'}
                  </span>
                  <span className="font-mono-nums font-bold text-[var(--ink-primary)] inline-flex items-center gap-1 mt-0.5">
                    {b.type === 'dine-in' ? (
                      <>
                        <Users className="w-3.5 h-3.5 text-[var(--accent-purple-bright)]" />
                        <span>
                          {b.partySize} {b.partySize === 1 ? 'Guest' : 'Guests'}
                          {b.totalInr > 0 ? ` · ₹${b.totalInr}` : ''}
                        </span>
                      </>
                    ) : (
                      <span>₹{b.totalInr}</span>
                    )}
                  </span>
                </div>
              </div>

              {b.items.length > 0 && (
                <div className="pt-2.5 border-t border-[var(--hairline)]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
                    Reserved Items ({b.items.reduce((s, i) => s + i.qty, 0)})
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {b.items.map((item) => {
                      const thumb = getDishPhotoSrc(item.name);
                      return (
                        <div
                          key={item.id}
                          className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-2xl bg-[var(--surface-tile)] text-xs"
                        >
                          {thumb ? (
                            <img
                              src={thumb}
                              alt=""
                              className="w-6 h-6 rounded-full object-cover shrink-0"
                            />
                          ) : (
                            <UtensilsCrossed className="w-3.5 h-3.5 text-[var(--accent-purple-bright)]" />
                          )}
                          <span className="font-semibold text-[var(--ink-primary)]">
                            {item.qty}× {item.name}
                          </span>
                          <span className="font-mono-nums text-[11px] text-[var(--ink-secondary)]">
                            ₹{item.priceInr * item.qty}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {b.note && (
                <p className="text-xs text-[var(--ink-secondary)] bg-[var(--surface-tile)]/70 rounded-xl px-3 py-2">
                  Note: {b.note}
                </p>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[var(--ink-secondary)]">
                  {b.paymentMethod === 'upi' ? 'UPI Preferred' : 'Pay at Counter'}
                </span>

                <div className="flex items-center gap-2">
                  {isActive && b.paymentMethod === 'upi' && b.totalInr > 0 && b.shopUpiId && (
                    <a
                      href={buildUpiPayUrl(b.shopUpiId, b.shopName, b.totalInr, b.code)}
                      className="min-h-[38px] px-4 rounded-full bg-[var(--accent-purple)] text-white text-xs font-extrabold inline-flex items-center"
                    >
                      Pay ₹{b.totalInr} UPI
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenShop(b.shopId)}
                    className="min-h-[38px] px-4 rounded-full bg-[var(--surface-tile)] hover:bg-[var(--surface-tint)] text-xs font-bold text-[var(--ink-primary)] transition-colors"
                  >
                    View Menu
                  </button>
                  {isActive && (
                    <button
                      type="button"
                      onClick={() => onCancelBooking(b.id)}
                      className="min-h-[38px] px-4 rounded-full border border-[var(--hairline)] hover:bg-red-500/10 text-xs font-bold text-[var(--ink-secondary)] hover:text-red-500 inline-flex items-center gap-1.5 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
