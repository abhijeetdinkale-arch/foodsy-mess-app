import React from 'react';
import {
  DAY_NAMES,
  DayIndex,
  MealType,
  SEASONS,
  SeasonKey,
  WeekNumber,
  resolveDayMeal,
} from '../data/messMenu';

interface WeeklyMatrixViewProps {
  week: WeekNumber;
  onWeekChange: (week: WeekNumber) => void;
  season: SeasonKey;
  onSeasonChange: (season: SeasonKey) => void;
  todayWeek: WeekNumber;
  todayDayIndex: DayIndex;
  onJumpToMeal: (week: WeekNumber, dayIndex: DayIndex, mealType: MealType) => void;
  userMealPlan?: MealType[];
}

const DEFAULT_MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'snacks', 'dinner'];

export const WeeklyMatrixView: React.FC<WeeklyMatrixViewProps> = ({
  week,
  onWeekChange,
  season,
  onSeasonChange,
  todayWeek,
  todayDayIndex,
  onJumpToMeal,
  userMealPlan = DEFAULT_MEAL_ORDER,
}) => {
  const activeMealOrder = userMealPlan.length > 0 ? userMealPlan : DEFAULT_MEAL_ORDER;

  return (
    <div className="space-y-5">
      <div className="rounded-[28px] bg-[var(--surface-card)] border border-[var(--hairline)] p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[var(--ink-primary)] tracking-tight">
            Weekly Schedule
          </h2>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Tap any meal to inspect full dishes and plan your plate.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--surface-tile)]" role="group" aria-label="Cycle week">
            {([1, 2] as WeekNumber[]).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => onWeekChange(w)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-colors whitespace-nowrap min-h-[40px] ${
                  week === w
                    ? 'bg-[var(--accent-purple)] text-white'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Week {w}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--surface-tile)]" role="group" aria-label="Season">
            {SEASONS.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => onSeasonChange(s.key)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
                  season === s.key
                    ? 'bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {DAY_NAMES.map((dayName, idx) => {
          const dayIndex = idx as DayIndex;
          const isToday = week === todayWeek && dayIndex === todayDayIndex;

          return (
            <div
              key={`${week}-${dayIndex}`}
              className={`rounded-[28px] bg-[var(--surface-card)] border p-5 transition-colors ${
                isToday
                  ? 'border-[var(--accent-purple-bright)]/55 ring-1 ring-[var(--accent-purple-bright)]/20 shadow-sm'
                  : 'border-[var(--hairline)] shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-[var(--hairline)]">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-extrabold text-[var(--ink-primary)]">
                    {dayName}
                  </h3>
                  <span className="text-xs text-[var(--ink-secondary)]">
                    · Week {week}
                  </span>
                </div>
                {isToday && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-purple-soft)] text-xs font-bold text-[var(--accent-purple-text)]">
                    Today
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeMealOrder.map((mealType) => {
                  const plan = resolveDayMeal(week, dayIndex, mealType, season);
                  return (
                    <button
                      key={mealType}
                      type="button"
                      onClick={() => onJumpToMeal(week, dayIndex, mealType)}
                      className="rounded-2xl bg-[var(--surface-tile)]/75 hover:bg-[var(--accent-purple-soft)] border border-[var(--hairline)] p-3.5 text-left transition-colors flex flex-col justify-between min-h-[88px]"
                    >
                      <span className="text-xs font-bold text-[var(--accent-purple-text)]">
                        {plan.label}
                      </span>
                      <p className="mt-1.5 text-xs font-medium text-[var(--ink-primary)] leading-relaxed line-clamp-2">
                        {plan.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
