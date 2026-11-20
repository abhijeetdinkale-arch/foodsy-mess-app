import React, { useDeferredValue, useMemo, useState } from 'react';
import { ArrowRight, Heart, MapPin, Search, Sparkles, Store, X } from 'lucide-react';
import { CampusShop } from '../data/campusShops';
import {
  DayIndex,
  MealType,
  SeasonKey,
  WeekNumber,
  searchAllMeals,
} from '../data/messMenu';
import { searchCampusShops } from '../services/shopsService';

interface SearchViewProps {
  season: SeasonKey;
  favorites: string[];
  shops: CampusShop[];
  onToggleFavorite: (dishName: string) => void;
  onJumpToMeal: (week: WeekNumber, dayIndex: DayIndex, mealType: MealType) => void;
  onOpenShop: (shopId: string) => void;
}

const QUICK_CRAVINGS = [
  'Biryani',
  'Samosa',
  'Paneer',
  'Chai',
  'Maggi',
  'Idli',
  'Prantha',
  'Gulab Jamun',
  'Chhole',
  'Rajma',
];

export const SearchView: React.FC<SearchViewProps> = ({
  season,
  favorites,
  shops,
  onToggleFavorite,
  onJumpToMeal,
  onOpenShop,
}) => {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const messHits = useMemo(
    () => searchAllMeals(deferredQuery, season, favoritesOnly, favorites),
    [deferredQuery, season, favoritesOnly, favorites]
  );

  const shopResults = useMemo(() => {
    if (favoritesOnly || !deferredQuery.trim()) {
      return { sponsoredHits: [], organicHits: [] };
    }
    return searchCampusShops(shops, deferredQuery);
  }, [shops, deferredQuery, favoritesOnly]);

  const totalShopHits =
    shopResults.sponsoredHits.length + shopResults.organicHits.length;

  return (
    <div className="space-y-5">
      <div className="rounded-[28px] bg-[var(--surface-card)] border border-[var(--hairline)] p-5 sm:p-6 shadow-2xs">
        <h2 className="text-xl font-extrabold text-[var(--ink-primary)] tracking-tight">
          Search Mess &amp; Campus Dining
        </h2>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          Find when dishes are served in the mess or book a table/pickup at campus restaurants.
        </p>

        <div className="mt-4 relative flex items-center">
          <Search
            className="w-4 h-4 text-[var(--ink-secondary)] absolute left-4 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dish (e.g., Biryani, Samosa, Paneer, Chai...)"
            aria-label="Search mess and campus shop dishes"
            className="w-full h-12 pl-11 pr-11 rounded-2xl bg-[var(--surface-tile)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple-bright)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="w-10 h-10 rounded-full flex items-center justify-center absolute right-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setFavoritesOnly((prev) => !prev)}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors min-h-[38px] ${
              favoritesOnly
                ? 'bg-[var(--accent-purple)] text-white'
                : 'bg-[var(--surface-tile)] text-[var(--ink-primary)] hover:bg-[var(--surface-tint)]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-white' : ''}`} />
            <span>Favorites ({favorites.length})</span>
          </button>

          {QUICK_CRAVINGS.map((term) => {
            const active = query.toLowerCase() === term.toLowerCase();
            return (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setFavoritesOnly(false);
                  setQuery(active ? '' : term);
                }}
                className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-medium transition-colors min-h-[38px] ${
                  active
                    ? 'bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)]'
                    : 'bg-[var(--surface-tile)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {term}
              </button>
            );
          })}
        </div>
      </div>

      {shopResults.sponsoredHits.length > 0 && (
        <div className="space-y-2.5">
          {shopResults.sponsoredHits.slice(0, 1).map(({ shop, item }) => (
            <div
              key={`sp-${shop.id}-${item.id}`}
              className="rounded-[28px] bg-[var(--accent-purple)] text-white p-5 shadow-sm border border-white/10"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide">
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  <span>Featured Match</span>
                </span>
                <span className="font-mono-nums text-sm font-extrabold">
                  ₹{item.priceInr}
                </span>
              </div>

              <div className="mt-2.5 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-lg font-extrabold tracking-tight truncate">
                    {item.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-white/85 flex items-center gap-1 truncate">
                    <Store className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="font-semibold">{shop.name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{shop.location}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenShop(shop.id)}
                  className="min-h-[40px] px-4 py-1.5 rounded-full bg-white hover:bg-white/95 text-[#09090B] text-xs font-extrabold shrink-0 transition-colors"
                >
                  Menu &amp; Book
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalShopHits > 0 &&
        (shopResults.organicHits.length > 0 || shopResults.sponsoredHits.length > 1) && (
          <div className="rounded-[28px] bg-[var(--surface-card)] border border-[var(--hairline)] overflow-hidden shadow-2xs">
            <div className="px-5 py-3.5 border-b border-[var(--hairline)] flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--ink-primary)] flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-[var(--accent-purple-bright)]" aria-hidden="true" />
                <span>Available at Campus Restaurants</span>
              </span>
              <span className="text-xs font-mono-nums text-[var(--ink-secondary)]">
                {totalShopHits} {totalShopHits === 1 ? 'stall' : 'items'}
              </span>
            </div>

            <ul className="divide-y divide-[var(--hairline)]">
              {[...shopResults.sponsoredHits.slice(1), ...shopResults.organicHits].map(
                ({ shop, item }) => (
                  <li key={`${shop.id}-${item.id}`}>
                    <button
                      type="button"
                      onClick={() => onOpenShop(shop.id)}
                      className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--surface-tile)]/60 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[var(--ink-primary)] truncate">
                            {item.name}
                          </span>
                          {shop.isSample && (
                            <span className="px-1.5 py-0.5 rounded bg-[var(--surface-tile)] text-[10px] font-semibold text-[var(--ink-secondary)]">
                              Sample
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                          <span className="font-semibold text-[var(--accent-purple-text)]">
                            {shop.name}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 truncate">
                            <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                            {shop.location}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="font-mono-nums text-xs sm:text-sm font-extrabold text-[var(--ink-primary)]">
                          ₹{item.priceInr}
                        </span>
                        <span className="w-9 h-9 rounded-full bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] flex items-center justify-center">
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </div>
                    </button>
                  </li>
                )
              )}
            </ul>
          </div>
        )}

      <div className="rounded-[28px] bg-[var(--surface-card)] border border-[var(--hairline)] overflow-hidden shadow-2xs">
        <div className="px-5 py-3.5 border-b border-[var(--hairline)] flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--ink-primary)]">
            {favoritesOnly
              ? 'Saved Favorites (Mess)'
              : query
                ? `Hostel Mess Matches for "${query}"`
                : 'Full Mess Dish Directory'}
          </span>
          <span className="text-xs font-mono-nums text-[var(--ink-secondary)]">
            {messHits.length} results
          </span>
        </div>

        {messHits.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-[var(--ink-primary)]">
              {favoritesOnly && favorites.length === 0
                ? 'No favorite dishes saved yet.'
                : 'No matching dishes in the hostel mess menu.'}
            </p>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {favoritesOnly && favorites.length === 0
                ? 'Tap the heart icon on any dish to track when it is served.'
                : 'Check Campus Restaurants above or try Dal, Rice, Paneer, or Prantha.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--hairline)] max-h-[560px] overflow-y-auto">
            {messHits.slice(0, 80).map((hit, idx) => {
              const isFav = favorites.includes(hit.dish.name);
              return (
                <li
                  key={`${hit.dish.id}-${idx}`}
                  className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 hover:bg-[var(--surface-tile)]/60 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onJumpToMeal(hit.week, hit.dayIndex, hit.mealType)}
                    className="flex-1 min-w-0 text-left focus:outline-none"
                  >
                    <div className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                      {hit.dish.name}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                      <span className="font-semibold text-[var(--accent-purple-text)]">
                        {hit.dayName} (Wk {hit.week})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{hit.mealLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{hit.dish.role}</span>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(hit.dish.name)}
                      aria-label={
                        isFav
                          ? `Remove ${hit.dish.name} from favorites`
                          : `Favorite ${hit.dish.name}`
                      }
                      className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[var(--surface-tile)] transition-colors"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFav
                            ? 'text-[var(--accent-purple-bright)] fill-[var(--accent-purple-bright)]'
                            : 'text-[var(--ink-secondary)]'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onJumpToMeal(hit.week, hit.dayIndex, hit.mealType)}
                      aria-label={`Open ${hit.dayName} ${hit.mealLabel}`}
                      className="w-10 h-10 rounded-full bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] flex items-center justify-center hover:bg-[var(--accent-amoled-hover)] transition-colors"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};
