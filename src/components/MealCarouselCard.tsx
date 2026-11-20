import React from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import { DayMealPlan, DayIndex } from '../data/messMenu';
import { HeroPlateArt } from './DishArtwork';

interface MealCarouselCardProps {
  plan: DayMealPlan;
  dayIndex: DayIndex;
  isActive: boolean;
  isLiveNow: boolean;
  hasFavorite: boolean;
  onSelect: () => void;
}

export const MealCarouselCard: React.FC<MealCarouselCardProps> = ({
  plan,
  dayIndex,
  isActive,
  isLiveNow,
  hasFavorite,
  onSelect,
}) => {
  const timing = dayIndex === 0 ? plan.timingSunday : plan.timingWorking;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`group relative snap-center shrink-0 w-[236px] sm:w-full pt-14 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D3C30] rounded-[28px] transition-transform duration-200 ${
        isActive ? 'scale-100' : 'scale-[0.97] sm:scale-100 opacity-90 sm:opacity-100'
      }`}
    >
      {/* Overlapping overhead circular plate matching reference screenshot */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-10 pointer-events-none transition-transform duration-200 group-hover:-translate-y-1">
        <HeroPlateArt mealType={plan.mealType} size="sm" />
      </div>

      {/* Elevated card body */}
      <div
        className={`relative overflow-hidden rounded-[28px] bg-[#FCFBF7] pt-16 pb-14 px-5 transition-all duration-200 border ${
          isActive
            ? 'border-[#1D3C30]/25 shadow-[0_16px_36px_-12px_rgba(29,60,48,0.14)]'
            : 'border-[#1D3C30]/10 shadow-[0_8px_24px_-12px_rgba(29,60,48,0.08)] hover:border-[#1D3C30]/20'
        }`}
      >
        <div className="flex items-center justify-between gap-2 text-xs text-[#58635D]">
          <span className="font-mono-nums truncate">{timing}</span>
          {hasFavorite && (
            <Heart className="w-3.5 h-3.5 text-[#1D3C30] fill-[#1D3C30] shrink-0" aria-label="Contains favorite dish" />
          )}
        </div>

        <h3 className="mt-1.5 text-lg font-bold text-[#18231E] tracking-tight flex items-center gap-2">
          <span>{plan.label}</span>
          {isLiveNow && (
            <span className="text-[11px] font-semibold text-[#1D3C30]">
              · Serving now
            </span>
          )}
        </h3>

        <p className="mt-1.5 text-sm text-[#58635D] leading-snug line-clamp-2 min-h-[2.5rem]">
          {plan.summary}
        </p>

        <div className="mt-3 text-xs text-[#58635D] font-mono-nums">
          {plan.dishes.length} items on menu
        </div>

        {/* Bottom-right signature forest green corner arrow CTA */}
        <div
          className={`absolute bottom-0 right-0 w-14 h-11 rounded-tl-2xl flex items-center justify-center transition-colors duration-200 ${
            isActive
              ? 'bg-[#1D3C30] text-white'
              : 'bg-[#1D3C30]/90 text-white group-hover:bg-[#1D3C30]'
          }`}
          aria-hidden="true"
        >
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </div>
      </div>
    </div>
  );
};
