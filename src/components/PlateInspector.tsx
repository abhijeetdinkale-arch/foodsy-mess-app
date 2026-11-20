import React, { useEffect, useState } from 'react';
import { Check, Coffee, Heart, Leaf, UtensilsCrossed } from 'lucide-react';
import {
  DAY_NAMES,
  DayIndex,
  DayMealPlan,
  MenuDish,
  SEASONS,
  SeasonKey,
  WeekNumber,
} from '../data/messMenu';
import { DishTileArt, HeroPlateArt } from './DishArtwork';

interface PlateInspectorProps {
  plan: DayMealPlan;
  week: WeekNumber;
  dayIndex: DayIndex;
  season: SeasonKey;
  onSeasonChange: (season: SeasonKey) => void;
  favorites: string[];
  onToggleFavorite: (dishName: string) => void;
  selectedPlateIds: string[];
  onTogglePlateItem: (dishId: string) => void;
  onClearPlate: () => void;
  goingMeals: Record<string, boolean>;
  onToggleGoing: (mealKey: string) => void;
}

export const PlateInspector: React.FC<PlateInspectorProps> = ({
  plan,
  week,
  dayIndex,
  season,
  onSeasonChange,
  favorites,
  onToggleFavorite,
  selectedPlateIds,
  onTogglePlateItem,
  onClearPlate,
  goingMeals,
  onToggleGoing,
}) => {
  const [activeSection, setActiveSection] = useState<string>('All');
  const [plateOnlyMode, setPlateOnlyMode] = useState(false);

  useEffect(() => {
    setActiveSection('All');
    setPlateOnlyMode(false);
  }, [plan.mealType, week, dayIndex]);

  const timing = dayIndex === 0 ? plan.timingSunday : plan.timingWorking;
  const mealKey = `${week}-${dayIndex}-${plan.mealType}`;
  const isGoing = !!goingMeals[mealKey];

  const plateItemsForMeal = plan.dishes.filter((d) => selectedPlateIds.includes(d.id));
  const visibleDishes = plan.dishes.filter((dish) => {
    if (plateOnlyMode) return selectedPlateIds.includes(dish.id);
    if (activeSection === 'All') return true;
    return dish.section === activeSection;
  });

  const hasSeasonalInMeal = plan.dishes.some((d) => d.isSeasonal || d.isNoteAdjusted);

  return (
    <section
      aria-label={`${plan.label} plate details`}
      className="rounded-3xl bg-[#FCFBF7] border border-[#1D3C30]/10 shadow-[0_14px_40px_-16px_rgba(29,60,48,0.1)] overflow-hidden"
    >
      <div className="relative px-5 sm:px-8 pt-6 pb-5 bg-gradient-to-b from-[#F3F0E0]/75 to-[#FCFBF7]">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-7">
          <div className="flex justify-center shrink-0">
            <HeroPlateArt mealType={plan.mealType} size="lg" />
          </div>

          <div className="flex-1 min-w-0 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-[#58635D]">
              <span>{DAY_NAMES[dayIndex]}</span>
              <span aria-hidden="true">·</span>
              <span>Week {week}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-nums">{timing}</span>
            </div>

            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#18231E] tracking-tight text-balance">
              {plan.label}
            </h2>

            <p className="mt-1.5 text-sm text-[#58635D] leading-relaxed">
              {plan.summary}
            </p>

            {/* Season switcher when seasonal vegetables or snacks beverage rules apply */}
            <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <div
                className="inline-flex items-center gap-1 p-1 rounded-full bg-[#EDE8D8]"
                role="group"
                aria-label="Season menu selector"
              >
                {SEASONS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => onSeasonChange(s.key)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                      season === s.key
                        ? 'bg-[#1D3C30] text-white shadow-xs'
                        : 'text-[#58635D] hover:text-[#18231E]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {hasSeasonalInMeal && (
                <span className="inline-flex items-center gap-1 text-xs text-[#1D3C30] font-medium">
                  <Leaf className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Seasonal items resolved</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {plateItemsForMeal.length > 0 && (
          <div className="mt-5 pt-4 border-t border-[#1D3C30]/10">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-semibold text-[#18231E]">
                My Plate ({plateItemsForMeal.length} selected)
              </span>
              <button
                type="button"
                onClick={onClearPlate}
                className="text-xs font-medium text-[#58635D] hover:text-[#18231E] underline underline-offset-2"
              >
                Clear plate
              </button>
            </div>
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {plateItemsForMeal.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTogglePlateItem(item.id)}
                  className="shrink-0 flex items-center gap-2 rounded-xl bg-[#EDE8D8] px-3 py-2 text-left hover:bg-[#E4DEC9] transition-colors min-h-[44px]"
                  title="Tap to remove from plate"
                >
                  <span className="text-xs font-semibold text-[#18231E] whitespace-nowrap">
                    {item.name}
                  </span>
                  <span className="text-xs text-[#58635D]" aria-hidden="true">
                    ×
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Underline Section Tabs matching BASES | TOPPINGS | PREMIUMS */}
      <div className="border-y border-[#1D3C30]/10 px-4 sm:px-8 flex items-center gap-5 overflow-x-auto no-scrollbar bg-[#FCFBF7]">
        {['All', ...plan.sections].map((sec) => {
          const isTabActive = !plateOnlyMode && activeSection === sec;
          return (
            <button
              key={sec}
              type="button"
              onClick={() => {
                setPlateOnlyMode(false);
                setActiveSection(sec);
              }}
              className={`relative py-3.5 text-xs font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors min-h-[44px] ${
                isTabActive ? 'text-[#18231E]' : 'text-[#58635D] hover:text-[#18231E]'
              }`}
            >
              <span>{sec}</span>
              {isTabActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-[#1D3C30]" />
              )}
            </button>
          );
        })}
      </div>

      <div className="p-4 sm:p-7">
        <div className="flex items-center justify-between mb-3.5">
          <p className="text-xs text-[#58635D]">
            Tap any dish to add to your custom mess plate, or heart it for quick alerts.
          </p>
          <span className="text-xs font-mono-nums text-[#58635D] shrink-0 ml-2">
            {visibleDishes.length} {visibleDishes.length === 1 ? 'dish' : 'dishes'}
          </span>
        </div>

        {visibleDishes.length === 0 ? (
          <div className="py-10 text-center">
            <UtensilsCrossed className="w-8 h-8 text-[#58635D]/50 mx-auto mb-2" />
            <p className="text-sm text-[#58635D]">No items selected on your plate yet.</p>
            <button
              type="button"
              onClick={() => setPlateOnlyMode(false)}
              className="mt-3 text-xs font-semibold text-[#1D3C30] underline underline-offset-4"
            >
              Show all items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-3.5">
            {visibleDishes.map((dish: MenuDish) => {
              const isSelected = selectedPlateIds.includes(dish.id);
              const isFav = favorites.includes(dish.name);

              return (
                <div
                  key={dish.id}
                  className={`relative rounded-2xl p-3 flex flex-col items-center text-center transition-all duration-150 ${
                    isSelected
                      ? 'bg-[#E1E7D7] ring-2 ring-[#1D3C30]'
                      : 'bg-[#EDE8D8] hover:bg-[#E7E1CE]'
                  }`}
                >
                  {/* Top controls row: Favorite heart + Plate checkmark */}
                  <div className="w-full flex items-center justify-between mb-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(dish.name);
                      }}
                      aria-label={isFav ? `Remove ${dish.name} from favorites` : `Save ${dish.name} as favorite`}
                      className="w-9 h-9 -ml-1 -mt-1 rounded-full flex items-center justify-center text-[#58635D] hover:bg-white/50 transition-colors"
                    >
                      <Heart
                        className={`w-4 h-4 transition-colors ${
                          isFav ? 'text-[#B83B32] fill-[#B83B32]' : 'text-[#58635D]'
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => onTogglePlateItem(dish.id)}
                      aria-label={isSelected ? `Remove ${dish.name} from plate` : `Add ${dish.name} to plate`}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-[#1D3C30] text-white'
                          : 'bg-white/65 text-[#58635D] hover:bg-white'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Clickable dish artwork & title */}
                  <button
                    type="button"
                    onClick={() => onTogglePlateItem(dish.id)}
                    className="w-full flex flex-col items-center focus:outline-none"
                  >
                    <DishTileArt category={dish.category} name={dish.name} />

                    <span className="mt-2 text-[13px] font-semibold text-[#18231E] leading-snug line-clamp-2">
                      {dish.name}
                    </span>

                    <span className="mt-1 text-[11px] text-[#58635D] leading-tight line-clamp-1">
                      {dish.accompaniment ? `with ${dish.accompaniment}` : dish.role}
                    </span>

                    {(dish.isSeasonal || dish.isNoteAdjusted) && (
                      <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-medium text-[#1D3C30]">
                        {dish.isNoteAdjusted ? (
                          <Coffee className="w-2.5 h-2.5" aria-hidden="true" />
                        ) : (
                          <Leaf className="w-2.5 h-2.5" aria-hidden="true" />
                        )}
                        <span>{dish.isNoteAdjusted ? 'Oct–Mar Coffee' : 'Seasonal'}</span>
                      </span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-6 pt-5 border-t border-[#1D3C30]/10 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPlateOnlyMode((prev) => !prev)}
            className="flex-1 h-12 rounded-full border border-[#1D3C30]/35 bg-transparent text-[#18231E] text-sm font-semibold hover:bg-[#EDE8D8] active:scale-[0.98] transition-all whitespace-nowrap px-4"
          >
            {plateOnlyMode
              ? 'Show Full Menu'
              : plateItemsForMeal.length > 0
                ? `View My Plate (${plateItemsForMeal.length})`
                : 'Customize Plate'}
          </button>

          <button
            type="button"
            onClick={() => onToggleGoing(mealKey)}
            className={`flex-1 h-12 rounded-full text-sm font-semibold active:scale-[0.98] transition-all whitespace-nowrap px-4 flex items-center justify-center gap-2 ${
              isGoing
                ? 'bg-[#2E5E4B] text-white'
                : 'bg-[#1D3C30] text-white hover:bg-[#152D24]'
            }`}
          >
            {isGoing && <Check className="w-4 h-4" aria-hidden="true" />}
            <span>{isGoing ? 'Going to Mess' : 'Plan This Meal'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
