import React, { useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  Clock,
  Heart,
  LayoutGrid,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  Users,
  X,
} from 'lucide-react';
import {
  CampusShop,
  ShopMenuItem,
  getShopOpeningLabel,
  isShopOpenNow,
} from '../data/campusShops';
import { DishCategory } from '../data/messMenu';
import { CreateBookingInput } from '../hooks/useBookings';
import { searchCampusShops } from '../services/shopsService';
import { SponsorConfig } from '../services/sponsorService';
import { BookingType, PaymentMethod, RestaurantBooking, buildUpiPayUrl } from '../types/booking';
import { DishTileArt, getDishPhotoSrc } from './DishArtwork';
import { DishInfoModal } from './DishInfoModal';
import { FoodsyLogo } from './FoodsyLogo';
import { OrbitalDishWheel } from './OrbitalDishWheel';
import { SponsorBanner } from './SponsorBanner';

interface ShopsViewProps {
  now: Date;
  shops: CampusShop[];
  sponsor?: SponsorConfig;
  activeShopId: string | null;
  onSelectShop: (shopId: string | null) => void;
  likedShopIds: string[];
  onToggleLikedShop: (shopId: string) => void;
  activeBookingsCount: number;
  onCreateBooking: (input: CreateBookingInput) => RestaurantBooking;
  onGoToBookings: () => void;
  headerActions?: React.ReactNode;
  onLogoClick?: () => void;
}

type FeedFilter = 'all' | 'open' | 'under60' | 'meals' | 'snacks' | 'beverages';
type SearchSubTab = 'shops' | 'dishes';
type ShopDetailFilter = 'all' | 'under60' | 'promoted';

const SHOP_TO_DISH_CATEGORY: Record<ShopMenuItem['category'], DishCategory> = {
  meals: 'north',
  snacks: 'snack',
  beverages: 'beverage',
};

const FEED_FILTERS: { id: FeedFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open Now' },
  { id: 'under60', label: 'Under ₹60' },
  { id: 'meals', label: 'Meals & Biryani' },
  { id: 'snacks', label: 'Snacks' },
  { id: 'beverages', label: 'Chai & Shakes' },
];

const TIME_SLOTS = ['In 15 mins', 'In 30 mins', 'In 45 mins', 'In 1 hour', 'Tonight 8:00 PM'];

function VegMark() {
  return (
    <span
      aria-label="Vegetarian"
      className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] border border-[#15803D] shrink-0"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#15803D]" />
    </span>
  );
}

export const ShopsView: React.FC<ShopsViewProps> = ({
  now,
  shops,
  sponsor,
  activeShopId,
  onSelectShop,
  likedShopIds,
  onToggleLikedShop,
  activeBookingsCount,
  onCreateBooking,
  onGoToBookings,
  headerActions,
  onLogoClick,
}) => {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [feedFilter, setFeedFilter] = useState<FeedFilter>('all');
  const [searchSubTab, setSearchSubTab] = useState<SearchSubTab>('shops');
  const [shopDishQuery, setShopDishQuery] = useState('');
  const deferredShopDishQuery = useDeferredValue(shopDishQuery);
  const [shopDetailFilter, setShopDetailFilter] = useState<ShopDetailFilter>('all');
  const [traysByShop, setTraysByShop] = useState<Record<string, Record<string, number>>>({});

  // Booking Modal State
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingType, setBookingType] = useState<BookingType>('dine-in');
  const [bookingSlot, setBookingSlot] = useState<string>(TIME_SLOTS[0]);
  const [partySize, setPartySize] = useState<number>(2);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('counter');
  const [bookingNote, setBookingNote] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<RestaurantBooking | null>(null);
  const [inspectedDish, setInspectedDish] = useState<ShopMenuItem | null>(null);
  const [showShopGrid, setShowShopGrid] = useState(true);

  useEffect(() => {
    setShopDishQuery('');
    setShopDetailFilter('all');
    setIsBookingOpen(false);
    setInspectedDish(null);
    setShowShopGrid(true);
    setPaymentMethod('counter');
    setConfirmedBooking(null);
  }, [activeShopId]);

  useEffect(() => {
    if (!activeShopId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isBookingOpen) {
          setIsBookingOpen(false);
        } else {
          onSelectShop(null);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeShopId, isBookingOpen, onSelectShop]);

  const activeShop = useMemo(
    () => shops.find((s) => s.id === activeShopId) || null,
    [shops, activeShopId]
  );

  const activeTray = useMemo(
    () => (activeShop ? traysByShop[activeShop.id] || {} : {}),
    [activeShop, traysByShop]
  );

  const updateTrayQty = (shopId: string, itemId: string, delta: number) => {
    setTraysByShop((prev) => {
      const currentShopTray = { ...(prev[shopId] || {}) };
      const nextQty = (currentShopTray[itemId] || 0) + delta;
      if (nextQty <= 0) {
        delete currentShopTray[itemId];
      } else {
        currentShopTray[itemId] = nextQty;
      }
      return { ...prev, [shopId]: currentShopTray };
    });
  };

  const clearShopTray = (shopId: string) => {
    setTraysByShop((prev) => {
      const next = { ...prev };
      delete next[shopId];
      return next;
    });
  };

  const searchResults = useMemo(
    () => searchCampusShops(shops, deferredQuery),
    [shops, deferredQuery]
  );

  const filteredShops = useMemo(() => {
    return [...shops]
      .filter((shop) => {
        if (feedFilter === 'open') return isShopOpenNow(shop, now);
        if (feedFilter === 'under60') return shop.menu.some((m) => m.priceInr <= 60);
        if (feedFilter === 'meals' || feedFilter === 'snacks' || feedFilter === 'beverages') {
          return shop.menu.some((m) => m.category === feedFilter);
        }
        return true;
      })
      .sort((a, b) => {
        const openDiff = Number(isShopOpenNow(b, now)) - Number(isShopOpenNow(a, now));
        if (openDiff !== 0) return openDiff;
        return Number(!!b.isFeaturedListing) - Number(!!a.isFeaturedListing);
      });
  }, [shops, feedFilter, now]);

  const openShops = useMemo(
    () => filteredShops.filter((s) => isShopOpenNow(s, now)),
    [filteredShops, now]
  );
  const closedShops = useMemo(
    () => filteredShops.filter((s) => !isShopOpenNow(s, now)),
    [filteredShops, now]
  );

  const matchingShopsInSearch = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const seen = new Set<string>();
    const out: CampusShop[] = [];
    for (const hit of [...searchResults.sponsoredHits, ...searchResults.organicHits]) {
      if (!seen.has(hit.shop.id)) {
        seen.add(hit.shop.id);
        out.push(hit.shop);
      }
    }
    return out;
  }, [query, searchResults]);

  // ==================== FULL-SCREEN RESTAURANT MENU & BOOKING VIEW ====================
  if (activeShop) {
    const isOpen = isShopOpenNow(activeShop, now);
    const isLiked = likedShopIds.includes(activeShop.id);
    const q = deferredShopDishQuery.trim().toLowerCase();
    const visibleDishes = activeShop.menu.filter((item) => {
      if (shopDetailFilter === 'under60' && item.priceInr > 60) return false;
      if (
        shopDetailFilter === 'promoted' &&
        !(item.sponsoredKeywords && item.sponsoredKeywords.length > 0)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    const selectedItems = activeShop.menu.filter((m) => (activeTray[m.id] || 0) > 0);
    const selectedQtyCount = selectedItems.reduce(
      (sum, item) => sum + (activeTray[item.id] || 0),
      0
    );
    const selectedTotal = selectedItems.reduce(
      (sum, item) => sum + item.priceInr * (activeTray[item.id] || 0),
      0
    );

    const handleConfirmBooking = (e: React.FormEvent) => {
      e.preventDefault();
      const created = onCreateBooking({
        shopId: activeShop.id,
        shopName: activeShop.name,
        shopLocation: activeShop.location,
        shopImage: activeShop.heroImage,
        shopUpiId: activeShop.upiId,
        type: bookingType,
        slot: bookingSlot,
        partySize: bookingType === 'dine-in' ? partySize : 1,
        items: selectedItems.map((it) => ({
          id: it.id,
          name: it.name,
          priceInr: it.priceInr,
          qty: activeTray[it.id] || 1,
        })),
        paymentMethod: selectedItems.length > 0 ? paymentMethod : 'counter',
        note: bookingNote,
      });
      setConfirmedBooking(created);
      clearShopTray(activeShop.id);
      setBookingNote('');
      setIsBookingOpen(false);
    };

    return (
      <div
        className={`fixed inset-0 z-50 bg-[var(--canvas-bg)] flex flex-col ${
          showShopGrid ? 'overflow-y-auto overscroll-contain' : 'h-[100dvh] overflow-hidden'
        }`}
      >
        {/* Sticky Safe-Area Top Bar (Purple header keeps device time crisp) */}
        <div className="sticky top-0 z-30 bg-[var(--accent-purple)] text-white pt-safe px-4 py-2.5 shrink-0">
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => onSelectShop(null)}
              aria-label="Back to Campus Dining"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="min-w-0 flex-1 text-center">
              <h1 className="text-sm sm:text-base font-extrabold tracking-tight truncate">
                {activeShop.name}
              </h1>
              <p className="text-[10px] font-semibold text-purple-200 truncate">
                {isOpen ? 'Open Now' : 'Closed'} · {activeShop.location}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowShopGrid((prev) => !prev)}
                aria-label={showShopGrid ? 'Launch Select Dish interactive view' : 'Back to main menu grid'}
                title={showShopGrid ? 'Select Dish' : 'All Menu Grid'}
                className={`h-9 px-3 rounded-full flex items-center justify-center gap-1.5 text-xs font-extrabold transition-colors ${
                  showShopGrid
                    ? 'bg-white text-[var(--accent-purple)] shadow-xs'
                    : 'bg-white/15 hover:bg-white/25 text-white'
                }`}
              >
                {showShopGrid ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Select Dish</span>
                  </>
                ) : (
                  <>
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Menu</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleLikedShop(activeShop.id)}
                aria-label={isLiked ? 'Remove shop from favorites' : 'Save shop'}
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
              >
                <Heart
                  className={`w-4 h-4 ${isLiked ? 'text-white fill-white' : ''}`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Clean Thank You Confirmation Overlay (inspired by video cart completion) */}
        {confirmedBooking && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Booking confirmed"
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-5"
          >
            <div className="w-full max-w-sm rounded-[32px] bg-[var(--surface-card)] border border-[var(--hairline)] p-6 text-center shadow-2xl space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#16A34A]/15 flex items-center justify-center">
                <span className="w-12 h-12 rounded-full bg-[#16A34A] text-white flex items-center justify-center shadow-md">
                  <Check className="w-6 h-6 stroke-[3]" />
                </span>
              </div>

              <div>
                <h2 className="text-2xl font-extrabold text-[var(--ink-primary)] tracking-tight">
                  Thank You!
                </h2>
                <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
                  Your booking at {confirmedBooking.shopName} is confirmed.
                </p>
              </div>

              <div className="rounded-2xl bg-[var(--surface-tile)] border border-[var(--hairline)] p-3.5 space-y-1 text-xs">
                <p className="font-mono-nums font-extrabold text-[var(--accent-purple-text)]">
                  Pass {confirmedBooking.code}
                </p>
                <p className="text-[var(--ink-primary)] font-semibold">
                  {confirmedBooking.type === 'dine-in'
                    ? `Table for ${confirmedBooking.partySize}`
                    : 'Self-Pickup'}{' '}
                  · {confirmedBooking.slot}
                </p>
                {confirmedBooking.totalInr > 0 && (
                  <p className="text-[var(--ink-secondary)]">
                    Total: ₹{confirmedBooking.totalInr}{' '}
                    {confirmedBooking.paymentMethod === 'upi' ? '(UPI)' : '(Pay at counter)'}
                  </p>
                )}
              </div>

              <div className="space-y-2 pt-1">
                {confirmedBooking.paymentMethod === 'upi' &&
                  confirmedBooking.totalInr > 0 &&
                  confirmedBooking.shopUpiId && (
                    <a
                      href={buildUpiPayUrl(
                        confirmedBooking.shopUpiId,
                        confirmedBooking.shopName,
                        confirmedBooking.totalInr,
                        confirmedBooking.code
                      )}
                      className="w-full h-12 rounded-full bg-[var(--accent-purple)] text-white text-sm font-extrabold flex items-center justify-center shadow-md"
                    >
                      Pay ₹{confirmedBooking.totalInr} via UPI
                    </a>
                  )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmedBooking(null)}
                    className="flex-1 h-12 rounded-full border border-[var(--hairline)] text-xs font-extrabold text-[var(--ink-primary)]"
                  >
                    Back to Menu
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedBooking(null);
                      onSelectShop(null);
                      onGoToBookings();
                    }}
                    className="flex-1 h-12 rounded-full bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] text-xs font-extrabold shadow-md"
                  >
                    View Pass
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {!showShopGrid ? (
          /* FULL-SCREEN PINTEREST VIDEO ORBITAL DISH MENU */
          <div className="flex-1 flex flex-col min-h-0">
            <OrbitalDishWheel
              items={activeShop.menu}
              tray={activeTray}
              onInspectDish={setInspectedDish}
              onUpdateQty={(itemId, delta) => updateTrayQty(activeShop.id, itemId, delta)}
            />

            {/* Floating Bottom Controls Bar */}
            <div className="relative z-30 px-4 pb-safe pt-2 shrink-0">
              <div className="max-w-2xl mx-auto">
                {selectedQtyCount > 0 ? (
                  <div className="w-full h-14 rounded-full bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] p-1.5 pr-2 flex items-center justify-between gap-2 shadow-xl">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="relative w-11 h-11 rounded-full bg-[var(--accent-purple-bright)] text-white flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-white text-[#09090B] text-[10px] font-extrabold flex items-center justify-center shadow-xs font-mono-nums">
                          {selectedQtyCount}
                        </span>
                      </span>
                      <span className="text-xs font-extrabold font-mono-nums truncate pl-1">
                        ₹{selectedTotal} · {selectedQtyCount} item{selectedQtyCount > 1 ? 's' : ''}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setShowShopGrid(true)}
                        className="h-10 px-3 rounded-full text-[11px] font-bold opacity-85 hover:opacity-100"
                      >
                        All
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBookingType('pickup');
                          setIsBookingOpen(true);
                        }}
                        className="h-11 px-4 rounded-full bg-[var(--accent-purple-bright)] hover:bg-[var(--accent-purple)] text-white text-xs font-extrabold transition-colors"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2.5 py-1">
                    <button
                      type="button"
                      onClick={() => setShowShopGrid(true)}
                      className="h-11 px-4 rounded-full bg-[var(--surface-card)] border border-[var(--hairline)] text-xs font-extrabold text-[var(--ink-primary)] inline-flex items-center gap-2"
                    >
                      <LayoutGrid className="w-4 h-4 text-[var(--accent-purple-bright)]" />
                      <span>All Dishes ({activeShop.menu.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setBookingType('dine-in');
                        setIsBookingOpen(true);
                      }}
                      className="h-11 px-5 rounded-full bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-md"
                    >
                      <CalendarCheck className="w-4 h-4" />
                      <span>Book Table</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* SEARCHABLE ALL-MENU GRID VIEW */
          <div className="max-w-2xl w-full mx-auto px-4 pt-4 pb-28 space-y-4">
            <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--hairline)] p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[var(--accent-purple-text)] truncate">
                  {activeShop.offerText || activeShop.cuisines}
                </p>
                <p className="text-[11px] text-[var(--ink-secondary)] mt-0.5">
                  Tap any dish for nutrition &amp; ingredients
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowShopGrid(false)}
                className="min-h-[34px] px-3.5 rounded-full bg-[var(--accent-purple)] text-white text-xs font-bold shrink-0 inline-flex items-center gap-1.5 shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Select Dish</span>
              </button>
            </div>

            <div className="relative flex items-center">
            <Search
              className="w-4 h-4 text-[var(--ink-secondary)] absolute left-4 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={shopDishQuery}
              onChange={(e) => setShopDishQuery(e.target.value)}
              placeholder={`Search menu in ${activeShop.name}...`}
              aria-label={`Search dishes in ${activeShop.name}`}
              className="w-full h-11 pl-11 pr-10 rounded-2xl bg-[var(--surface-card)] border border-[var(--hairline)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple-bright)]"
            />
            {shopDishQuery && (
              <button
                type="button"
                onClick={() => setShopDishQuery('')}
                aria-label="Clear dish search"
                className="w-9 h-9 rounded-full flex items-center justify-center absolute right-1 text-[var(--ink-secondary)]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'all', label: `All (${activeShop.menu.length})` },
                { id: 'under60', label: 'Under ₹60' },
                { id: 'promoted', label: 'Bestsellers' },
              ] as { id: ShopDetailFilter; label: string }[]
            ).map((pill) => {
              const active = shopDetailFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setShopDetailFilter(pill.id)}
                  className={`shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                    active
                      ? 'bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] border-transparent'
                      : 'bg-[var(--surface-card)] text-[var(--ink-primary)] border-[var(--hairline)]'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[var(--ink-primary)]">
              Menu ({visibleDishes.length})
            </h2>
            <span className="text-[11px] text-[var(--ink-secondary)]">
              Add items to pre-book for pickup or table
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {visibleDishes.map((item) => {
              const qty = activeTray[item.id] || 0;
              const photoSrc = getDishPhotoSrc(item.name);
              const isPromoted = !!(
                item.sponsoredKeywords && item.sponsoredKeywords.length > 0
              );

              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[var(--surface-card)] border border-[var(--hairline)] overflow-hidden flex flex-col justify-between shadow-2xs"
                >
                  <button
                    type="button"
                    onClick={() => setInspectedDish(item)}
                    className="text-left w-full focus:outline-none group"
                  >
                    <div className="relative aspect-square bg-[var(--surface-tile)] flex items-center justify-center overflow-hidden">
                      {photoSrc ? (
                        <img
                          src={photoSrc}
                          alt={item.name}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <DishTileArt
                          category={SHOP_TO_DISH_CATEGORY[item.category]}
                          name={item.name}
                          sizeClassName="w-24 h-24"
                        />
                      )}
                      {isPromoted && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[var(--accent-purple)] text-white text-[10px] font-bold">
                          Popular
                        </span>
                      )}
                    </div>

                    <div className="p-2.5 pb-1">
                      <div className="flex items-center gap-1.5">
                        <VegMark />
                        {isPromoted && (
                          <span className="text-[10px] font-bold text-[var(--accent-purple-text)]">
                            Bestseller
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 text-xs sm:text-[13px] font-bold text-[var(--ink-primary)] leading-snug line-clamp-2">
                        {item.name}
                      </h3>
                    </div>
                  </button>

                  <div className="p-2.5 pt-2 flex items-center justify-between gap-2">
                    <span className="font-mono-nums text-xs sm:text-sm font-extrabold text-[var(--ink-primary)]">
                      ₹{item.priceInr}
                    </span>

                    {qty > 0 ? (
                      <div className="inline-flex items-center rounded-xl bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] h-[34px] px-1 gap-1">
                        <button
                          type="button"
                          onClick={() => updateTrayQty(activeShop.id, item.id, -1)}
                          aria-label={`Decrease ${item.name}`}
                          className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-white/15"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono-nums text-xs font-extrabold px-1">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateTrayQty(activeShop.id, item.id, 1)}
                          aria-label={`Increase ${item.name}`}
                          className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-white/15"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateTrayQty(activeShop.id, item.id, 1)}
                        className="min-h-[34px] px-3.5 rounded-xl text-xs font-extrabold border border-[var(--accent-purple-bright)]/40 bg-[var(--surface-card)] text-[var(--accent-purple-text)] hover:bg-[var(--accent-purple-soft)] transition-all"
                      >
                        ADD
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        )}

        {/* Sticky Bottom Plate/Booking Bar when browsing Grid */}
        {showShopGrid && selectedQtyCount > 0 && (
          <div className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-safe pt-2 bg-gradient-to-t from-[var(--canvas-bg)] via-[var(--canvas-bg)]/90 to-transparent pointer-events-none">
            <div className="max-w-md mx-auto pointer-events-auto">
              <div className="w-full h-14 rounded-full bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] p-1.5 pr-2 flex items-center justify-between gap-2 shadow-xl">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="relative w-11 h-11 rounded-full bg-[var(--accent-purple-bright)] text-white flex items-center justify-center shrink-0">
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-white text-[#09090B] text-[10px] font-extrabold flex items-center justify-center shadow-xs font-mono-nums">
                      {selectedQtyCount}
                    </span>
                  </span>

                  <div className="flex -space-x-2 overflow-hidden shrink-0" aria-hidden="true">
                    {selectedItems.slice(0, 3).map((item) => {
                      const thumb = getDishPhotoSrc(item.name);
                      return thumb ? (
                        <img
                          key={item.id}
                          src={thumb}
                          alt=""
                          className="w-7 h-7 rounded-full object-cover bg-white ring-2 ring-[var(--accent-amoled)]"
                        />
                      ) : null;
                    })}
                  </div>

                  <span className="text-xs font-extrabold font-mono-nums truncate pl-1">
                    ₹{selectedTotal}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => clearShopTray(activeShop.id)}
                    className="h-10 px-3 rounded-full text-[11px] font-bold opacity-75 hover:opacity-100 transition-opacity"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBookingType('pickup');
                      setIsBookingOpen(true);
                    }}
                    className="h-11 px-4 rounded-full bg-[var(--accent-purple-bright)] hover:bg-[var(--accent-purple)] text-white text-xs font-extrabold transition-colors"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Booking Modal (Dine-in Table or Self-Pickup) */}
        {isBookingOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Book at ${activeShop.name}`}
            className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/75 p-4"
          >
            <form
              onSubmit={handleConfirmBooking}
              className="w-full max-w-md rounded-[30px] bg-[var(--surface-card)] text-[var(--ink-primary)] p-5 sm:p-6 shadow-2xl border border-[var(--hairline)] space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-purple-text)]">
                    Table or Counter Pickup
                  </span>
                  <h2 className="text-xl font-extrabold tracking-tight mt-0.5">
                    {activeShop.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsBookingOpen(false)}
                  aria-label="Close booking dialog"
                  className="w-9 h-9 rounded-full bg-[var(--surface-tile)] flex items-center justify-center text-[var(--ink-secondary)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Mode Switcher */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[var(--surface-tile)]">
                {(
                  [
                    { id: 'dine-in', label: 'Dine-in Table' },
                    { id: 'pickup', label: 'Self-Pickup' },
                  ] as { id: BookingType; label: string }[]
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setBookingType(mode.id)}
                    className={`min-h-[40px] rounded-xl text-xs font-extrabold transition-colors ${
                      bookingType === mode.id
                        ? 'bg-[var(--accent-purple)] text-white shadow-xs'
                        : 'text-[var(--ink-secondary)]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {/* Party size if Dine-in */}
              {bookingType === 'dine-in' && (
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] flex items-center gap-1.5 mb-2">
                    <Users className="w-3.5 h-3.5" />
                    <span>Guests</span>
                  </span>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setPartySize(n)}
                        className={`flex-1 h-10 rounded-xl text-xs font-extrabold font-mono-nums border transition-colors ${
                          partySize === n
                            ? 'bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] border-transparent'
                            : 'bg-[var(--surface-tile)] text-[var(--ink-primary)] border-[var(--hairline)]'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Time Slot */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] flex items-center gap-1.5 mb-2">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Arrival Slot</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setBookingSlot(slot)}
                      className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors ${
                        bookingSlot === slot
                          ? 'bg-[var(--accent-purple-soft)] text-[var(--accent-purple-text)] border-[var(--accent-purple-bright)]/50'
                          : 'bg-[var(--surface-tile)] text-[var(--ink-secondary)] border-[var(--hairline)]'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Note */}
              <div>
                <label
                  htmlFor="booking-note"
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1.5"
                >
                  Note for Kitchen / Table (Optional)
                </label>
                <input
                  id="booking-note"
                  type="text"
                  value={bookingNote}
                  onChange={(e) => setBookingNote(e.target.value)}
                  placeholder="e.g., Less spicy, corner table..."
                  className="w-full h-11 px-3.5 rounded-2xl bg-[var(--surface-tile)] border border-[var(--hairline)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple-bright)]"
                />
              </div>

              {selectedItems.length > 0 && (
                <div className="space-y-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] block mb-2">
                      Payment Preference
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('counter')}
                        className={`min-h-[40px] px-3 rounded-xl text-xs font-bold border transition-colors ${
                          paymentMethod === 'counter'
                            ? 'bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] border-transparent'
                            : 'bg-[var(--surface-tile)] text-[var(--ink-primary)] border-[var(--hairline)]'
                        }`}
                      >
                        Pay at Counter
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('upi')}
                        className={`min-h-[40px] px-3 rounded-xl text-xs font-bold border transition-colors ${
                          paymentMethod === 'upi'
                            ? 'bg-[var(--accent-purple)] text-white border-transparent'
                            : 'bg-[var(--surface-tile)] text-[var(--ink-primary)] border-[var(--hairline)]'
                        }`}
                      >
                        Pay via UPI
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[var(--surface-tile)] p-3 text-xs space-y-1">
                    <div className="flex justify-between font-bold text-[var(--ink-primary)]">
                      <span>Pre-selected Dishes ({selectedQtyCount})</span>
                      <span className="font-mono-nums">₹{selectedTotal}</span>
                    </div>
                    <p className="text-[11px] text-[var(--ink-secondary)]">
                      {paymentMethod === 'upi'
                        ? activeShop.upiId
                          ? 'Opens your UPI app directly after confirming.'
                          : 'UPI ID not configured for this stall — pay via QR at counter.'
                        : `Payable directly at ${activeShop.name} counter.`}
                    </p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full h-12 rounded-full bg-[var(--accent-amoled)] hover:bg-[var(--accent-amoled-hover)] text-[var(--accent-amoled-ink)] text-sm font-extrabold shadow-lg transition-all"
              >
                Confirm {bookingType === 'dine-in' ? 'Table Booking' : 'Pickup Booking'}
              </button>
            </form>
          </div>
        )}

        {inspectedDish && (
          <DishInfoModal
            isOpen={!!inspectedDish}
            name={inspectedDish.name}
            category={SHOP_TO_DISH_CATEGORY[inspectedDish.category]}
            badgeText={
              inspectedDish.sponsoredKeywords && inspectedDish.sponsoredKeywords.length > 0
                ? 'Campus Bestseller'
                : 'Fresh Made'
            }
            subtitleText={activeShop.name}
            description={inspectedDish.description}
            tags={inspectedDish.tags}
            priceInr={inspectedDish.priceInr}
            trayQty={activeTray[inspectedDish.id] || 0}
            onIncrementTray={() => updateTrayQty(activeShop.id, inspectedDish.id, 1)}
            onDecrementTray={() => updateTrayQty(activeShop.id, inspectedDish.id, -1)}
            onClose={() => setInspectedDish(null)}
          />
        )}
      </div>
    );
  }

  // ==================== CLEAN VISUAL CAMPUS FOOD CARDS ====================
  const renderShopCard = (shop: CampusShop) => {
    const open = isShopOpenNow(shop, now);
    const isLiked = likedShopIds.includes(shop.id);

    return (
      <article
        key={shop.id}
        onClick={() => onSelectShop(shop.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectShop(shop.id);
          }
        }}
        className="cv-card rounded-[26px] bg-[var(--surface-card)] border border-[var(--hairline)] overflow-hidden shadow-2xs hover:border-[var(--accent-purple-bright)]/40 active:scale-[0.99] transition-all cursor-pointer"
      >
        <div className="relative h-44 w-full bg-[var(--surface-tile)] flex items-center justify-center overflow-hidden">
          <div className="w-36 h-36 rounded-full bg-[var(--surface-card)]/85 p-2 flex items-center justify-center shadow-sm">
            <img
              src={shop.heroImage}
              alt={shop.name}
              loading="lazy"
              decoding="async"
              className={`w-full h-full object-contain rounded-full ${
                open ? '' : 'grayscale opacity-75'
              }`}
            />
          </div>

          <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
            {shop.isFeaturedListing ? (
              <span className="px-2.5 py-1 rounded-full bg-[var(--accent-purple)] text-white text-[10px] font-extrabold uppercase tracking-wide shadow-xs">
                Featured
              </span>
            ) : (
              <span />
            )}

            <button
              type="button"
              aria-label={isLiked ? `Remove ${shop.name} from favorites` : `Save ${shop.name}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleLikedShop(shop.id);
              }}
              className="w-9 h-9 rounded-full bg-[var(--surface-card)]/90 border border-[var(--hairline)] text-[var(--ink-primary)] flex items-center justify-center shadow-2xs"
            >
              <Heart
                className={`w-4 h-4 ${
                  isLiked ? 'text-[var(--accent-purple-bright)] fill-[var(--accent-purple-bright)]' : ''
                }`}
              />
            </button>
          </div>

          {!open && (
            <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/75 text-white text-[10px] font-bold">
              {getShopOpeningLabel(shop)}
            </span>
          )}
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-base sm:text-lg font-extrabold text-[var(--ink-primary)] tracking-tight">
              {shop.name}
            </h2>
            <span
              className={`text-[11px] font-bold shrink-0 ${
                open ? 'text-[var(--status-open-ink)]' : 'text-[var(--ink-secondary)]'
              }`}
            >
              {open ? 'Open Now' : 'Closed'}
            </span>
          </div>

          <p className="mt-0.5 text-xs font-medium text-[var(--ink-secondary)]">
            {shop.cuisines}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1 font-medium text-[var(--ink-primary)]">
              <MapPin className="w-3.5 h-3.5 text-[var(--accent-purple-bright)]" aria-hidden="true" />
              <span>{shop.location}</span>
            </span>
            <span className="inline-flex items-center gap-1 font-mono-nums">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{shop.timings}</span>
            </span>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="bg-[var(--accent-purple)] flex flex-col min-h-screen">
      {/* Sticky Safe-Area Top Bar with Search beside Dark Mode & Profile */}
      <div className="sticky top-0 z-30 pt-safe pb-2.5 px-4 sm:px-6 bg-[var(--accent-purple)]">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          <FoodsyLogo variant="light" onClick={onLogoClick} />

          <div className="flex items-center gap-1.5 flex-1 justify-end min-w-0">
            <div className="relative flex-1 max-w-[175px] sm:max-w-[230px] flex items-center">
              <Search
                className="w-3.5 h-3.5 text-white/80 absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                aria-label="Search campus restaurants and dishes"
                className="w-full h-9 pl-8 pr-7 rounded-full bg-white/15 border border-white/20 text-xs text-white placeholder:text-white/75 focus:outline-none focus:bg-white focus:text-[#09090B] focus:placeholder:text-[#52525B] transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="w-7 h-7 rounded-full flex items-center justify-center absolute right-0.5 text-white/80 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {headerActions && <div className="flex items-center gap-1.5 shrink-0">{headerActions}</div>}
          </div>
        </div>
      </div>

      {/* Minimal Royal Purple Header Strip */}
      <div className="bg-[var(--accent-purple)] text-white pt-1 pb-9 px-4 sm:px-6 shrink-0">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Campus Food
          </h1>

          <button
            type="button"
            onClick={onGoToBookings}
            aria-label="View my bookings"
            className="h-9 px-3.5 rounded-full bg-white text-[#09090B] text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 shadow-xs transition-colors hover:bg-white/95"
          >
            <CalendarCheck className="w-3.5 h-3.5 text-[var(--accent-purple)]" />
            <span>Bookings</span>
            {activeBookingsCount > 0 && (
              <span className="min-w-[16px] h-[16px] px-1 rounded-full bg-[var(--accent-purple)] text-white text-[10px] font-mono-nums flex items-center justify-center">
                {activeBookingsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Curved White / AMOLED Dining Feed Sheet */}
      <div className="relative z-10 flex-1 rounded-t-[34px] bg-[var(--canvas-bg)] -mt-6 px-4 sm:px-6 pt-5 pb-28 shadow-[0_-12px_32px_rgba(0,0,0,0.16)]">
        <div className="max-w-3xl mx-auto space-y-4">

      {query.trim() ? (
        <div className="space-y-4">
          <div className="flex items-center gap-6 border-b border-[var(--hairline)] px-1">
            {(
              [
                { id: 'shops', label: `Restaurants (${matchingShopsInSearch.length})` },
                {
                  id: 'dishes',
                  label: `Dishes (${
                    searchResults.sponsoredHits.length + searchResults.organicHits.length
                  })`,
                },
              ] as { id: SearchSubTab; label: string }[]
            ).map((tab) => {
              const active = searchSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSearchSubTab(tab.id)}
                  className={`relative py-2.5 text-sm font-extrabold transition-colors ${
                    active ? 'text-[var(--ink-primary)]' : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-[var(--accent-purple-bright)]" />
                  )}
                </button>
              );
            })}
          </div>

          {searchResults.sponsoredHits.length > 0 && (
            <section
              aria-label="Featured search result"
              className="rounded-[24px] bg-[var(--accent-purple)] text-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  <span>Featured Pick</span>
                </span>
                <span className="font-mono-nums text-sm font-extrabold">
                  ₹{searchResults.sponsoredHits[0].item.priceInr}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-extrabold truncate">
                    {searchResults.sponsoredHits[0].item.name}
                  </h2>
                  <p className="text-xs text-white/85 truncate">
                    {searchResults.sponsoredHits[0].shop.name} ·{' '}
                    {searchResults.sponsoredHits[0].shop.location}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectShop(searchResults.sponsoredHits[0].shop.id)}
                  className="min-h-[38px] px-4 rounded-full bg-white text-[#09090B] text-xs font-extrabold shrink-0"
                >
                  Menu &amp; Book
                </button>
              </div>
            </section>
          )}

          {searchSubTab === 'shops' ? (
            matchingShopsInSearch.length === 0 ? (
              <div className="rounded-[24px] bg-[var(--surface-card)] border border-[var(--hairline)] p-8 text-center">
                <p className="text-sm font-bold text-[var(--ink-primary)]">
                  No restaurants matched &ldquo;{query}&rdquo;
                </p>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  Try searching Samosa, Biryani, Chai, Dosa, or Burger.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {matchingShopsInSearch.map((shop) => {
                  const open = isShopOpenNow(shop, now);
                  return (
                    <button
                      key={shop.id}
                      type="button"
                      onClick={() => onSelectShop(shop.id)}
                      className="w-full rounded-[24px] bg-[var(--surface-card)] border border-[var(--hairline)] p-3 flex items-center gap-3.5 text-left shadow-2xs hover:bg-[var(--surface-tile)]/60 transition-colors"
                    >
                      <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-[var(--surface-tile)] shrink-0">
                        <img
                          src={shop.heroImage}
                          alt={shop.name}
                          className={`w-full h-full object-cover ${open ? '' : 'grayscale'}`}
                        />
                        {!open && (
                          <span className="absolute inset-x-0 bottom-0 bg-black/70 text-white text-[9px] font-extrabold uppercase text-center py-1">
                            Closed
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-extrabold text-[var(--ink-primary)] truncate">
                          {shop.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-[var(--ink-secondary)] truncate">
                          {shop.cuisines}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--ink-secondary)] truncate">
                          {shop.location}
                        </p>
                        <p
                          className={`mt-1.5 text-xs font-bold ${
                            open ? 'text-[var(--status-open-ink)]' : 'text-[var(--accent-purple-text)]'
                          }`}
                        >
                          {open ? `Open · ${shop.timings}` : getShopOpeningLabel(shop)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[...searchResults.sponsoredHits, ...searchResults.organicHits].map(
                ({ shop, item, isSponsored }) => {
                  const photoSrc = getDishPhotoSrc(item.name);
                  return (
                    <button
                      key={`${shop.id}-${item.id}`}
                      type="button"
                      onClick={() => onSelectShop(shop.id)}
                      className="rounded-2xl bg-[var(--surface-card)] border border-[var(--hairline)] overflow-hidden text-left flex flex-col justify-between shadow-2xs"
                    >
                      <div>
                        <div className="relative aspect-square bg-[var(--surface-tile)] flex items-center justify-center overflow-hidden">
                          {photoSrc ? (
                            <img
                              src={photoSrc}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <DishTileArt
                              category={SHOP_TO_DISH_CATEGORY[item.category]}
                              name={item.name}
                              sizeClassName="w-20 h-20"
                            />
                          )}
                          {isSponsored && (
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[var(--accent-purple)] text-white text-[9px] font-bold uppercase">
                              Featured
                            </span>
                          )}
                        </div>
                        <div className="p-2.5 pb-1">
                          <div className="flex items-center gap-1.5">
                            <VegMark />
                            <span className="text-[10px] font-semibold text-[var(--ink-secondary)] truncate">
                              {shop.name}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-bold text-[var(--ink-primary)] line-clamp-2">
                            {item.name}
                          </p>
                        </div>
                      </div>
                      <div className="p-2.5 pt-1 flex items-center justify-between">
                        <span className="font-mono-nums text-xs font-extrabold text-[var(--ink-primary)]">
                          ₹{item.priceInr}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[var(--accent-purple-text)]">
                          <Plus className="w-3 h-3" /> Book
                        </span>
                      </div>
                    </button>
                  );
                }
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          {sponsor && sponsor.enabled && <SponsorBanner sponsor={sponsor} />}

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {FEED_FILTERS.map((f) => {
              const active = feedFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFeedFilter(f.id)}
                  className={`shrink-0 min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                    active
                      ? 'bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] border-transparent'
                      : 'bg-[var(--surface-card)] text-[var(--ink-primary)] border-[var(--hairline)] hover:bg-[var(--surface-tile)]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {openShops.length > 0 && (
            <section aria-label="Open campus restaurants" className="space-y-3.5">
              {openShops.map(renderShopCard)}
            </section>
          )}

          {closedShops.length > 0 && (
            <section aria-label="Closed campus restaurants" className="space-y-3.5 pt-2">
              <h2 className="text-base font-extrabold text-[var(--ink-primary)] px-1">
                Closed Right Now
              </h2>
              {closedShops.map(renderShopCard)}
            </section>
          )}

          {filteredShops.length === 0 && (
            <div className="rounded-[26px] bg-[var(--surface-card)] border border-[var(--hairline)] p-8 text-center">
              <p className="text-sm font-bold text-[var(--ink-primary)]">
                No restaurants match this filter right now.
              </p>
              <button
                type="button"
                onClick={() => setFeedFilter('all')}
                className="mt-3 min-h-[42px] px-5 rounded-full bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] text-xs font-bold"
              >
                Show All Restaurants
              </button>
            </div>
          )}

        </>
      )}
        </div>
      </div>
    </div>
  );
};
