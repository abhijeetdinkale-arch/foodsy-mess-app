import React from 'react';
import { Clock, Heart, Utensils } from 'lucide-react';
import { DayMealPlan, DayIndex, MealType } from '../data/messMenu';
import { HeroPlateArt } from './DishArtwork';

interface MealSectionCardProps {
  plan: DayMealPlan;
  dayIndex: DayIndex;
  isLiveNow: boolean;
  startsInLabel?: string;
  isEnded?: boolean;
  favorites: string[];
  onToggleFavorite: (dishName: string) => void;
  index: number;
}

const PASTEL_TINTS: Record<MealType, { bg: string; icon: string }> = {
  breakfast: { bg: 'bg-[#E8F3EB]', icon: '🍳' },
  lunch: { bg: 'bg-[#FDF0E2]', icon: '🍛' },
  snacks: { bg: 'bg-[#FBF3D9]', icon: '☕' },
  dinner: { bg: 'bg-[#F8EBF0]', icon: '🍲' },
};

export const MealSectionCard: React.FC<MealSectionCardProps> = ({
  plan,
  dayIndex,
  isLiveNow,
  startsInLabel,
  isEnded = false,
  favorites,
  onToggleFavorite,
  index,
}) => {
  const timing = dayIndex === 0 ? plan.timingSunday : plan.timingWorking;
  const tint = PASTEL_TINTS[plan.mealType] || PASTEL_TINTS.lunch;
  const isImageRight = index % 2 === 1;

  return (
    <section
      className={`rounded-3xl bg-[#FCFBF7] border transition-all ${
        isLiveNow
          ? 'border-[#1D3C30] shadow-md ring-1 ring-[#1D3C30]/20'
          : 'border-[#1D3C30]/10 shadow-xs'
      }`}
    >
      <div className="p-5 sm:p-6">
        {/* Header: Food Plate Art + Details */}
        <div
          className={`flex items-start gap-4 sm:gap-6 ${
            isImageRight ? 'flex-row-reverse' : 'flex-row'
          }`}
        >
          {/* Food Plate Container */}
          <div
            className={`shrink-0 w-28 h-28 sm:w-32 sm:h-32 rounded-3xl ${tint.bg} border border-[#1D3C30]/10 flex items-center justify-center p-2`}
          >
            <HeroPlateArt mealType={plan.mealType} size="sm" />
          </div>

          {/* Details */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-base" role="img" aria-label={plan.label}>{tint.icon}</span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#18231E] tracking-tight">
                {plan.label}
              </h2>

              {isLiveNow ? (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#1D3C30] text-white">
                  Serving Now
                </span>
              ) : startsInLabel ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EDE8D8] text-[#1D3C30]">
                  <Clock className="w-3.5 h-3.5" />
                  {startsInLabel}
                </span>
              ) : isEnded ? (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EFECE0] text-[#58635D]">
                  Ended
                </span>
              ) : null}
            </div>

            <p className="text-xs font-mono-nums text-[#58635D] mb-2">{timing}</p>

            <p className="text-sm sm:text-base font-bold text-[#18231E] leading-snug">
              {plan.summary}
            </p>
          </div>
        </div>

        {/* Dish Items List */}
        <div className="mt-5 pt-4 border-t border-[#1D3C30]/10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#18231E] flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5 text-[#1D3C30]" />
              Items on Today's Menu ({plan.dishes.length})
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {plan.dishes.map((dish) => {
              const isFav = favorites.includes(dish.name);
              return (
                <div
                  key={dish.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-[#EDE8D8]/50 hover:bg-[#EDE8D8]/80 border border-[#1D3C30]/10 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-[#18231E] truncate block">{dish.name}</span>
                    <span className="text-[11px] text-[#58635D] block capitalize">
                      {dish.category}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(dish.name)}
                    aria-label={`Favorite ${dish.name}`}
                    className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-black/5 transition-colors shrink-0"
                  >
                    <Heart
                      className={`w-4 h-4 transition-colors ${
                        isFav ? 'text-red-500 fill-red-500' : 'text-[#58635D]'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
