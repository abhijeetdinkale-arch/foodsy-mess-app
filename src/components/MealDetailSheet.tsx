import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Clock, Coffee, Heart, Leaf } from 'lucide-react';
import {
  DAY_NAMES,
  DayIndex,
  DayMealPlan,
  MealType,
  MenuDish,
} from '../data/messMenu';
import { SponsorConfig } from '../services/sponsorService';
import { DishTileArt, HeroPlateArt } from './DishArtwork';
import { DishInfoModal } from './DishInfoModal';
import { FoodsyLogo } from './FoodsyLogo';
import { SponsorBanner } from './SponsorBanner';

const MEAL_TAB_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  snacks: 'Snacks',
  dinner: 'Dinner',
};

interface MealDetailSheetProps {
  plan: DayMealPlan | null;
  dayIndex: DayIndex;
  dateLabel?: string;
  isLiveNow: boolean;
  liveActiveMeal?: MealType;
  mealOrder?: MealType[];
  onSelectMeal?: (mealType: MealType) => void;
  startsInLabel?: string;
  favorites: string[];
  onToggleFavorite: (dishName: string) => void;
  sponsor?: SponsorConfig;
  mode?: 'sheet' | 'home';
  headerActions?: React.ReactNode;
  onLogoClick?: () => void;
  onClose?: () => void;
}

export const MealDetailSheet: React.FC<MealDetailSheetProps> = ({
  plan,
  dayIndex,
  dateLabel,
  isLiveNow,
  liveActiveMeal,
  mealOrder = ['breakfast', 'lunch', 'snacks', 'dinner'],
  onSelectMeal,
  startsInLabel,
  favorites,
  onToggleFavorite,
  sponsor,
  mode = 'sheet',
  headerActions,
  onLogoClick,
  onClose,
}) => {
  const isHome = mode === 'home';
  const [selectedDish, setSelectedDish] = useState<MenuDish | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!onSelectMeal || mealOrder.length < 2 || e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || !plan || !onSelectMeal || mealOrder.length < 2 || e.changedTouches.length === 0) {
      return;
    }
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < 56 || Math.abs(dx) <= Math.abs(dy) * 1.4) return;

    const currentIdx = mealOrder.indexOf(plan.mealType);
    if (currentIdx === -1) return;
    const nextIdx = dx < 0 ? currentIdx + 1 : currentIdx - 1;
    if (nextIdx >= 0 && nextIdx < mealOrder.length) {
      onSelectMeal(mealOrder[nextIdx]);
    }
  };

  useEffect(() => {
    if (!plan || isHome || !onClose) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [plan, isHome, onClose]);

  if (!plan) return null;

  const timing = dayIndex === 0 ? plan.timingSunday : plan.timingWorking;

  return (
    <div
      {...(isHome
        ? {}
        : {
            role: 'dialog' as const,
            'aria-modal': true,
            'aria-label': `${plan.label} meal details`,
          })}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={
        isHome
          ? 'bg-[var(--accent-purple)] flex flex-col min-h-screen'
          : 'fixed inset-0 z-50 bg-[var(--accent-purple)] overflow-y-auto overscroll-contain flex flex-col'
      }
    >
      {/* Sticky Safe-Area Top Bar prevents scrolled cards from overlapping device time */}
      <div className="sticky top-0 z-30 pt-safe pb-2.5 px-4 sm:px-6 bg-[var(--accent-purple)]">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
          {isHome ? (
            <FoodsyLogo variant="light" onClick={onLogoClick} />
          ) : (
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to Foodsy menu"
              className="inline-flex items-center gap-1.5 h-10 pl-3 pr-4 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-transform active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Menu</span>
            </button>
          )}

          {isHome && headerActions ? (
            <div className="flex items-center gap-1.5 shrink-0">{headerActions}</div>
          ) : (
            <div className="inline-flex items-center rounded-full bg-black/35 text-white px-3.5 py-1.5 text-xs font-semibold">
              <span>{dateLabel || DAY_NAMES[dayIndex]}</span>
            </div>
          )}
        </div>
      </div>

      {/* loooongtalk-inspired Deep Purple Curved Header */}
      <div className="relative pt-1 pb-12 px-4 sm:px-6 overflow-hidden shrink-0">
        <div className="relative z-10 max-w-2xl mx-auto">

          {onSelectMeal && mealOrder.length > 1 && (
            <div
              className="mt-3.5 flex items-center justify-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
              role="tablist"
              aria-label="Switch meal"
            >
              {mealOrder.map((m) => {
                const isSelectedMeal = plan.mealType === m;
                const isMealLive = liveActiveMeal === m;
                return (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={isSelectedMeal}
                    onClick={() => onSelectMeal(m)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap min-h-[34px] ${
                      isSelectedMeal
                        ? 'bg-white text-[#09090B]'
                        : 'bg-white/15 text-white hover:bg-white/25'
                    }`}
                  >
                    {isMealLive && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelectedMeal ? 'bg-[#16A34A]' : 'bg-[#4ADE80]'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span>{MEAL_TAB_LABELS[m]}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-4 flex justify-center">
            <HeroPlateArt mealType={plan.mealType} size="lg" />
          </div>
        </div>
      </div>

      {/* Curved Minimalist Sheet */}
      <div
        className={`relative z-10 flex-1 rounded-t-[34px] bg-[var(--canvas-bg)] -mt-7 px-4 sm:px-6 pt-8 shadow-[0_-12px_32px_rgba(0,0,0,0.18)] ${
          isHome ? 'pb-28' : 'pb-12'
        }`}
      >
        <div className="max-w-2xl mx-auto">
          <div className="text-center max-w-md mx-auto">
            {isHome && (
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1">
                {dateLabel || DAY_NAMES[dayIndex]}
              </p>
            )}
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--ink-primary)] tracking-tight">
              {plan.label}
            </h1>
            <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-mono-nums font-semibold text-[var(--accent-purple-text)]">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{timing}</span>
              {isLiveNow ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--status-open-ink)] font-bold">Serving Now</span>
                </>
              ) : (
                startsInLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{startsInLabel}</span>
                  </>
                )
              )}
            </div>
          </div>

          {sponsor && sponsor.enabled && (
            <div className="mt-4">
              <SponsorBanner sponsor={sponsor} />
            </div>
          )}

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {plan.dishes.map((dish: MenuDish) => {
              const isFav = favorites.includes(dish.name);

              return (
                <div
                  key={dish.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedDish(dish)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedDish(dish);
                    }
                  }}
                  className="relative rounded-[24px] p-3.5 pt-4 flex flex-col items-center text-center bg-[var(--surface-card)] border border-[var(--hairline)] hover:border-[var(--accent-purple-bright)]/40 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(dish.name);
                    }}
                    aria-label={
                      isFav
                        ? `Remove ${dish.name} from favorites`
                        : `Favorite ${dish.name}`
                    }
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--surface-tile)] transition-colors"
                  >
                    <Heart
                      className={`w-4 h-4 transition-transform ${
                        isFav
                          ? 'text-[var(--accent-purple-bright)] fill-[var(--accent-purple-bright)] scale-110'
                          : 'text-[var(--ink-secondary)]'
                      }`}
                    />
                  </button>

                  <div className="w-22 h-22 rounded-full flex items-center justify-center bg-[var(--surface-tile)]">
                    <DishTileArt
                      category={dish.category}
                      name={dish.name}
                      sizeClassName="w-18 h-18"
                    />
                  </div>
                  <span className="mt-2.5 text-[13px] font-bold text-[var(--ink-primary)] leading-snug line-clamp-2">
                    {dish.name}
                  </span>
                  <span className="mt-1 text-[11px] text-[var(--ink-secondary)] leading-tight line-clamp-1">
                    {dish.accompaniment ? `with ${dish.accompaniment}` : dish.role}
                  </span>
                  {(dish.isSeasonal || dish.isNoteAdjusted) && (
                    <span className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent-purple-soft)] text-[10px] font-semibold text-[var(--accent-purple-text)]">
                      {dish.isNoteAdjusted ? (
                        <Coffee className="w-2.5 h-2.5" aria-hidden="true" />
                      ) : (
                        <Leaf className="w-2.5 h-2.5" aria-hidden="true" />
                      )}
                      <span>{dish.isNoteAdjusted ? 'Oct–Mar Coffee' : 'Seasonal'}</span>
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {selectedDish && (
        <DishInfoModal
          isOpen={!!selectedDish}
          name={selectedDish.name}
          category={selectedDish.category}
          badgeText={selectedDish.role}
          accompaniment={selectedDish.accompaniment}
          isFavorite={favorites.includes(selectedDish.name)}
          onToggleFavorite={() => onToggleFavorite(selectedDish.name)}
          onClose={() => setSelectedDish(null)}
        />
      )}
    </div>
  );
};
