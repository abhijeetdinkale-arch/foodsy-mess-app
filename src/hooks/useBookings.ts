import { useCallback, useEffect, useMemo, useState } from 'react';
import { getSupabase } from '../lib/supabase';
import { trackEvent } from '../services/analyticsService';
import {
  BookingItemSummary,
  BookingStatus,
  BookingType,
  PaymentMethod,
  RestaurantBooking,
} from '../types/booking';

const BOOKINGS_STORAGE_KEY = 'foodsy_bookings_v1';

function loadBookings(): RestaurantBooking[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RestaurantBooking[]) : [];
  } catch {
    return [];
  }
}

function generateBookingCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `#FSY-${num}`;
}

export interface CreateBookingInput {
  shopId: string;
  shopName: string;
  shopLocation: string;
  shopImage: string;
  shopUpiId?: string;
  type: BookingType;
  slot: string;
  partySize: number;
  items: BookingItemSummary[];
  paymentMethod?: PaymentMethod;
  note?: string;
}

export function useBookings(userId?: string) {
  const [bookings, setBookings] = useState<RestaurantBooking[]>(() => loadBookings());

  useEffect(() => {
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookings]);

  // Optional live Supabase sync + Realtime subscription when configured & signed in
  useEffect(() => {
    if (!userId) return;

    let active = true;
    let cleanupRealtime: (() => void) | undefined;

    getSupabase().then((client) => {
      if (!client || !active) return;

      const fetchRemoteBookings = async () => {
        const { data, error } = await client
          .from('bookings')
          .select(
            'id, code, shop_id, type, slot, party_size, total_inr, payment_method, note, status, created_at, shops(name, location, hero_image, upi_id), booking_items(menu_item_id, item_name, qty, unit_price_inr)'
          )
          .order('created_at', { ascending: false })
          .limit(50);

        if (error || !data || !active) return;

        const mapped: RestaurantBooking[] = data.map((row: Record<string, unknown>) => {
          const shopRel = (row.shops || {}) as Record<string, unknown>;
          const itemsRel = Array.isArray(row.booking_items)
            ? (row.booking_items as Record<string, unknown>[])
            : [];
          return {
            id: String(row.id),
            code: String(row.code),
            shopId: String(row.shop_id),
            shopName: String(shopRel.name || row.shop_id),
            shopLocation: String(shopRel.location || ''),
            shopImage: String(shopRel.hero_image || ''),
            shopUpiId: shopRel.upi_id ? String(shopRel.upi_id) : undefined,
            type: row.type === 'pickup' ? 'pickup' : 'dine-in',
            slot: String(row.slot),
            partySize: Number(row.party_size || 1),
            totalInr: Number(row.total_inr || 0),
            paymentMethod: row.payment_method === 'upi' ? 'upi' : 'counter',
            note: row.note ? String(row.note) : undefined,
            status: (row.status as BookingStatus) || 'confirmed',
            createdAt: String(row.created_at),
            items: itemsRel.map((it) => ({
              id: String(it.menu_item_id),
              name: String(it.item_name),
              qty: Number(it.qty || 1),
              priceInr: Number(it.unit_price_inr || 0),
            })),
          };
        });
        setBookings(mapped);
      };

      fetchRemoteBookings();

      const channel = client
        .channel(`bookings-live-${userId}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'bookings' },
          () => {
            fetchRemoteBookings();
          }
        )
        .subscribe();

      cleanupRealtime = () => {
        client.removeChannel(channel);
      };
    });

    return () => {
      active = false;
      cleanupRealtime?.();
    };
  }, [userId]);

  const createBooking = useCallback(
    (input: CreateBookingInput): RestaurantBooking => {
      const totalInr = input.items.reduce((sum, it) => sum + it.priceInr * it.qty, 0);
      const localId = `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const booking: RestaurantBooking = {
        id: localId,
        code: generateBookingCode(),
        shopId: input.shopId,
        shopName: input.shopName,
        shopLocation: input.shopLocation,
        shopImage: input.shopImage,
        shopUpiId: input.shopUpiId,
        type: input.type,
        slot: input.slot,
        partySize: input.partySize,
        items: input.items,
        totalInr,
        paymentMethod: input.paymentMethod || 'counter',
        note: input.note?.trim() || undefined,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      };

      setBookings((prev) => [booking, ...prev]);
      trackEvent('booking_created', {
        shop_id: booking.shopId,
        type: booking.type,
        total_inr: booking.totalInr,
        payment_method: booking.paymentMethod,
      });

      if (userId) {
        getSupabase().then((client) => {
          if (!client) return;
          client
            .from('bookings')
            .insert({
              code: booking.code,
              user_id: userId,
              shop_id: booking.shopId,
              type: booking.type,
              slot: booking.slot,
              party_size: booking.partySize,
              total_inr: booking.totalInr,
              payment_method: booking.paymentMethod,
              note: booking.note || null,
              status: 'confirmed',
            })
            .select('id')
            .single()
            .then(({ data, error }) => {
              if (error || !data) return;
              setBookings((prev) =>
                prev.map((b) => (b.id === localId ? { ...b, id: data.id } : b))
              );
              if (booking.items.length > 0) {
                client
                  .from('booking_items')
                  .insert(
                    booking.items.map((it) => ({
                      booking_id: data.id,
                      menu_item_id: it.id,
                      item_name: it.name,
                      qty: it.qty,
                      unit_price_inr: it.priceInr,
                    }))
                  )
                  .then(() => {});
              }
            });
        });
      }

      return booking;
    },
    [userId]
  );

  const updateBookingStatus = useCallback(
    (bookingId: string, status: BookingStatus) => {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
      );
      trackEvent(`booking_${status}`, { booking_id: bookingId });

      if (userId && !bookingId.startsWith('bk-')) {
        getSupabase().then((client) => {
          if (!client) return;
          client
            .from('bookings')
            .update({ status })
            .eq('id', bookingId)
            .then(() => {});
        });
      }
    },
    [userId]
  );

  const cancelBooking = useCallback(
    (bookingId: string) => {
      updateBookingStatus(bookingId, 'cancelled');
    },
    [updateBookingStatus]
  );

  const activeCount = useMemo(
    () => bookings.filter((b) => b.status === 'confirmed' || b.status === 'ready').length,
    [bookings]
  );

  return {
    bookings,
    activeCount,
    createBooking,
    updateBookingStatus,
    cancelBooking,
  };
}
