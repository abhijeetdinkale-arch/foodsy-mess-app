import React, { useRef } from 'react';
import {
  CalendarDays,
  Heart,
  MoreVertical,
  Plus,
  UtensilsCrossed,
} from 'lucide-react';
import {
  DAY_NAMES,
  DayIndex,
  DayMealPlan,
  LiveMealStatus,
  MealType,
  WeekNumber,
} from '../data/messMenu';
import { DishTileArt, HeroPlateArt } from './DishArtwork';
import { MealSketchArt } from './MealSketchArt';

const MEAL_SHORT_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  snacks: 'Snacks',
  dinner: 'Dinner',
};

interface TodayMessViewProps {
  selectedWeek: WeekNumber;
  selectedDay: DayIndex;
  focusedMeal: MealType;
  activeMealOrder: MealType[];
  dayMealPlans: DayMealPlan[];
  focusedPlan: DayMealPlan | undefined;
  liveStatus: LiveMealStatus;
  isViewingToday: boolean;
  formattedSystemDate: string;
  favorites: string[];
  onFlipWeekParity: () => void;
  onSelectCategory: (mealType: MealType) => void;
  onOpenMealDetail: (mealType: MealType) => void;
  onToggleFavorite: (dishName: string) => void;
  onOpenWeek: () => void;
  onOpenServices: () => void;
}

export const TodayMessView: React.FC<TodayMessViewProps> = React.memo(({
  selectedWeek,
  selectedDay,
  focusedMeal,
  activeMealOrder,
  dayMealPlans,
  focusedPlan,
  liveStatus,
  isViewingToday,
  formattedSystemDate,
  favorites,
  onFlipWeekParity,
  onSelectCategory,
  onOpenMealDetail,
  onToggleFavorite,
  onOpenWeek,
  onOpenServices,
}) => {
  const carouselRefs = useRef<Partial<Record<MealType, HTMLDivElement | null>>>({});

  const handleCategoryClick = (mealType: MealType) => {
    onSelectCategory(mealType);
    const node = carouselRefs.current[mealType];
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  return (
    <div className="space-y-6">
      <section aria-label="Mess meal categories">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--ink-primary)] tracking-tight">
              {isViewingToday ? "Today's Mess" : `${DAY_NAMES[selectedDay]} Mess`}
            </h1>
            <p className="mt-0.5 text-xs font-medium text-[var(--ink-secondary)] flex flex-wrap items-center gap-1.5">
              <span>{formattedSystemDate}</span>
              <span aria-hidden="true">·</span>
              <span className="font-bold text-[var(--accent-purple-text)]">
                {liveStatus.statusText}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onFlipWeekParity}
            title="Switch between Week 1 and Week 2 menu cycle"
            aria-label={`Switch cycle week, currently Week ${selectedWeek}`}
            className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-full bg-[var(--surface-card)] hover:bg-[var(--surface-tile)] border border-[var(--hairline)] text-xs font-bold text-[var(--ink-primary)] transition-colors shrink-0"
          >
            <span>Wk {selectedWeek}</span>
            <MoreVertical className="w-3.5 h-3.5 text-[var(--ink-secondary)]" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
          {activeMealOrder.map((mealType) => {
            const isActive = focusedMeal === mealType;
            return (
              <button
                key={mealType}
                type="button"
                onClick={() => handleCategoryClick(mealType)}
                className={`rounded-2xl py-2.5 px-1.5 flex flex-col items-center justify-center gap-1 border transition-colors min-h-[76px] ${
                  isActive
                    ? 'bg-[var(--accent-purple-soft)] border-[var(--accent-purple-bright)]/45'
                    : 'bg-[var(--surface-card)] border-[var(--hairline)] hover:bg-[var(--surface-tile)]'
                }`}
              >
                <MealSketchArt mealType={mealType} active={isActive} />
                <span
                  className={`text-[11px] sm:text-xs tracking-tight ${
                    isActive
                      ? 'font-bold text-[var(--accent-purple-text)]'
                      : 'font-medium text-[var(--ink-secondary)]'
                  }`}
                >
                  {MEAL_SHORT_LABELS[mealType]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label="Featured mess meals" className="-mx-4 sm:mx-0">
        <div className="flex items-end gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar px-[14%] sm:px-4 pt-2 pb-8">
          {dayMealPlans.map((plan) => {
            const isFocused = focusedMeal === plan.mealType;
            const isLiveNow =
              isViewingToday &&
              liveStatus.isServingNow &&
              liveStatus.activeOrNextMeal === plan.mealType;
            const startsInLabel =
              isViewingToday &&
              !isLiveNow &&
              liveStatus.activeOrNextMeal === plan.mealType
                ? liveStatus.countdownLabel
                : undefined;
            const timing = selectedDay === 0 ? plan.timingSunday : plan.timingWorking;
            const highlightText = isLiveNow
              ? `Serving Now · ${liveStatus.countdownLabel}`
              : startsInLabel || timing;

            return (
              <div
                key={plan.mealType}
                ref={(el) => {
                  carouselRefs.current[plan.mealType] = el;
                }}
                className={`relative snap-center shrink-0 w-[72vw] max-w-[270px] sm:w-[260px] pt-16 transition-transform duration-150 ${
                  isFocused ? 'scale-100 opacity-100' : 'scale-[0.94] opacity-85'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenMealDetail(plan.mealType)}
                  aria-label={`Open ${plan.label} full menu`}
                  className="absolute top-0 left-1/2 -translate-x-1/2 z-10 focus:outline-none"
                >
                  <HeroPlateArt mealType={plan.mealType} size="md" />
                </button>

                <div
                  onClick={() => onOpenMealDetail(plan.mealType)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenMealDetail(plan.mealType);
                    }
                  }}
                  className={`relative rounded-[30px] pt-24 pb-10 px-5 text-center border transition-colors cursor-pointer ${
                    isFocused
                      ? 'bg-[var(--surface-card)] border-[var(--accent-purple-bright)]/40 shadow-md ring-1 ring-[var(--accent-purple-bright)]/15'
                      : 'bg-[var(--surface-card)] border-[var(--hairline)]'
                  }`}
                >
                  <h2 className="text-2xl font-extrabold text-[var(--ink-primary)] tracking-tight">
                    {plan.label}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[var(--ink-secondary)] line-clamp-1">
                    {plan.headline}
                  </p>
                  <p className="mt-2 text-xs font-extrabold font-mono-nums text-[var(--accent-purple-text)]">
                    {highlightText}
                  </p>

                  <span
                    aria-hidden="true"
                    className="absolute -bottom-5 left-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] shadow-lg flex items-center justify-center transition-transform hover:scale-105"
                  >
                    <Plus className="w-5 h-5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {focusedPlan && (
        <section
          aria-label={`${focusedPlan.label} dishes preview`}
          className="rounded-[28px] bg-[var(--surface-card)] border border-[var(--hairline)] overflow-hidden"
        >
          <div className="px-4 sm:px-5 py-4 border-b border-[var(--hairline)] flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[var(--ink-primary)]">
                {focusedPlan.label} Menu ({focusedPlan.dishes.length})
              </h3>
              <p className="text-xs text-[var(--ink-secondary)] line-clamp-1">
                {focusedPlan.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenMealDetail(focusedPlan.mealType)}
              className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[var(--accent-purple)] hover:bg-[var(--accent-purple-deep)] text-xs font-bold text-white transition-colors shrink-0"
            >
              Open
            </button>
          </div>

          <ul className="divide-y divide-[var(--hairline)]">
            {focusedPlan.dishes.slice(0, 4).map((dish) => {
              const isFav = favorites.includes(dish.name);
              return (
                <li
                  key={dish.id}
                  className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3 hover:bg-[var(--surface-tile)]/60 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onOpenMealDetail(focusedPlan.mealType)}
                    className="min-w-0 flex-1 text-left flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded-full bg-[var(--surface-tile)] flex items-center justify-center shrink-0">
                      <DishTileArt
                        category={dish.category}
                        name={dish.name}
                        sizeClassName="w-8 h-8"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-[var(--ink-primary)] truncate block">
                        {dish.name}
                      </span>
                      <span className="text-[11px] text-[var(--ink-secondary)] truncate block">
                        {dish.role}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(dish.name)}
                    aria-label={`Favorite ${dish.name}`}
                    className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--surface-tile)] transition-colors shrink-0"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isFav
                          ? 'text-[var(--accent-purple-bright)] fill-[var(--accent-purple-bright)]'
                          : 'text-[var(--ink-secondary)]'
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onOpenWeek}
          className="min-h-[46px] px-4 py-3 rounded-2xl bg-[var(--surface-card)] hover:bg-[var(--surface-tile)] border border-[var(--hairline)] flex items-center justify-center gap-2 text-xs font-bold text-[var(--ink-primary)] transition-colors"
        >
          <CalendarDays className="w-4 h-4 text-[var(--accent-purple-bright)]" aria-hidden="true" />
          <span>Weekly Menu</span>
        </button>

        <button
          type="button"
          onClick={onOpenServices}
          className="min-h-[46px] px-4 py-3 rounded-2xl bg-[var(--surface-card)] hover:bg-[var(--surface-tile)] border border-[var(--hairline)] flex items-center justify-center gap-2 text-xs font-bold text-[var(--ink-primary)] transition-colors"
        >
          <UtensilsCrossed className="w-4 h-4 text-[var(--accent-purple-bright)]" aria-hidden="true" />
          <span>Timings</span>
        </button>
      </div>
    </div>
  );
});
