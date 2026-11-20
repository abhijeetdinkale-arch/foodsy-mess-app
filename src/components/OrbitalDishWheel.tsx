import React, { useRef, useState } from 'react';
import { Flame, Info, Minus, Plus, Utensils } from 'lucide-react';
import { ShopMenuItem } from '../data/campusShops';
import { getDishNutritionProfile } from '../data/dishNutrition';
import { DishCategory } from '../data/messMenu';
import { DishTileArt, getDishPhotoSrc } from './DishArtwork';

const SHOP_TO_DISH_CATEGORY: Record<ShopMenuItem['category'], DishCategory> = {
  meals: 'north',
  snacks: 'snack',
  beverages: 'beverage',
};

interface OrbitalDishWheelProps {
  items: ShopMenuItem[];
  tray: Record<string, number>;
  onInspectDish: (item: ShopMenuItem) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
}

const ORBIT_RADIUS = 204;
const ANGLE_STEP_DEG = 60;
const WINDOW_OFFSETS = [-2, -1, 0, 1, 2];
const ORBIT_PIVOT_CLASS = 'left-[-24px] sm:left-[24px] top-[52%]';

export const OrbitalDishWheel: React.FC<OrbitalDishWheelProps> = ({
  items,
  tray,
  onInspectDish,
  onUpdateQty,
}) => {
  const count = items.length;
  const [step, setStep] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  if (count === 0) return null;

  const getItemAt = (slotIdx: number) => items[((slotIdx % count) + count) % count];
  const activeItem = getItemAt(step);
  const qty = tray[activeItem.id] || 0;
  const nutrition = getDishNutritionProfile(
    activeItem.name,
    SHOP_TO_DISH_CATEGORY[activeItem.category],
    activeItem.description
  );

  return (
    <section
      aria-label="Orbital menu selector"
      onTouchStart={(e) => {
        if (e.touches.length !== 1) return;
        touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        const start = touchStartRef.current;
        touchStartRef.current = null;
        if (!start || e.changedTouches.length === 0) return;
        const dy = e.changedTouches[0].clientY - start.y;
        const dx = e.changedTouches[0].clientX - start.x;
        if (Math.abs(dy) < 28 || Math.abs(dy) < Math.abs(dx)) return;
        setStep((prev) => prev + (dy < 0 ? 1 : -1));
      }}
      className="relative flex-1 w-full h-full overflow-hidden select-none"
    >
      {/* True Geometric Royal Purple Circle + Concentric Glowing Track */}
      <div
        aria-hidden="true"
        style={{
          width: `${ORBIT_RADIUS * 2}px`,
          height: `${ORBIT_RADIUS * 2}px`,
        }}
        className={`absolute ${ORBIT_PIVOT_CLASS} -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#5B21B6] via-[#491B85] to-[#260B48] border-2 border-[#A855F7]/80 shadow-[0_0_26px_rgba(168,85,247,0.44),inset_0_0_24px_rgba(168,85,247,0.22)] pointer-events-none`}
      >
        {/* 2 Glowing Orbital Dots Halfway Between the 3 Visible Plates */}
        {[-30, 30].map((dotAngle) => (
          <div
            key={dotAngle}
            style={{ transform: `rotate(${dotAngle}deg)` }}
            className="absolute left-1/2 top-1/2 w-0 h-0"
          >
            <span
              style={{ transform: `translate3d(${ORBIT_RADIUS}px, 0, 0) translate(-50%, -50%)` }}
              className="block w-3 h-3 rounded-full bg-white ring-4 ring-[#A855F7]/50 shadow-[0_0_12px_#C084FC]"
            />
          </div>
        ))}
      </div>

      {/* Top Pills: Select Dish (left) & 05 / 06 (right) */}
      <div className="absolute top-3.5 left-4 right-4 z-30 flex items-center justify-between pointer-events-none">
        <div className="px-3.5 py-1.5 rounded-full bg-[var(--surface-card)] border border-[var(--hairline)] shadow-sm">
          <span className="text-[11px] font-extrabold text-[var(--ink-primary)] tracking-tight block leading-none">
            Select Dish
          </span>
        </div>

        <div className="px-3 py-1.5 rounded-full bg-[var(--surface-card)] border border-[var(--hairline)] shadow-sm">
          <span className="font-mono-nums text-[11px] font-bold text-[var(--ink-secondary)] block leading-none">
            {String(((step % count) + count) % count + 1).padStart(2, '0')} /{' '}
            {String(count).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* 3-Dish Circular Orbiting Stage (-1, 0, +1 visible; ±2 fades cleanly off-arc) */}
      <div className={`absolute ${ORBIT_PIVOT_CLASS} w-0 h-0`}>
        {WINDOW_OFFSETS.map((offset) => {
          const slotIdx = step + offset;
          const item = getItemAt(slotIdx);
          const isVisible = Math.abs(offset) <= 1;
          const angle = offset * ANGLE_STEP_DEG;
          const isCenter = offset === 0;
          const scale = isCenter ? 1 : 0.68;
          const photoSrc = getDishPhotoSrc(item.name);

          return (
            <div
              key={slotIdx}
              style={{
                transform: `rotate(${angle}deg)`,
                opacity: isVisible ? (isCenter ? 1 : 0.96) : 0,
                pointerEvents: isVisible ? 'auto' : 'none',
                transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease',
              }}
              className={`absolute left-0 top-0 ${isCenter ? 'z-20' : 'z-10'}`}
            >
              <button
                type="button"
                onClick={() => (isCenter ? onInspectDish(item) : setStep(slotIdx))}
                tabIndex={isVisible ? 0 : -1}
                aria-hidden={!isVisible}
                aria-label={isCenter ? `Open ${item.name} details` : `Select ${item.name}`}
                style={{
                  transform: `translate3d(${ORBIT_RADIUS}px, 0, 0) translate(-50%, -50%) rotate(${-angle}deg) scale(${scale})`,
                  transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className={`w-[164px] h-[164px] rounded-full p-2 flex items-center justify-center bg-white ${
                  isCenter
                    ? 'ring-4 ring-[#C084FC]/65 shadow-[0_0_32px_rgba(168,85,247,0.42),0_16px_28px_rgba(0,0,0,0.22)]'
                    : 'ring-2 ring-[#C084FC]/50 shadow-[0_8px_22px_rgba(88,28,135,0.28)]'
                }`}
              >
                {photoSrc ? (
                  <img
                    src={photoSrc}
                    alt={item.name}
                    width={148}
                    height={148}
                    className="w-full h-full object-cover rounded-full select-none"
                  />
                ) : (
                  <DishTileArt
                    category={SHOP_TO_DISH_CATEGORY[item.category]}
                    name={item.name}
                    sizeClassName="w-28 h-28"
                  />
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Right Split Editorial Layout: Title above center dish, Action pills below center dish */}
      <div
        key={`${step}-${activeItem.id}`}
        className="relative z-20 h-full w-full pl-[186px] sm:pl-[256px] pr-4 sm:pr-7 pt-24 pb-5 flex flex-col justify-between pointer-events-none"
      >
        {/* Upper-Right: Bold Editorial Dish Title + Curved Purple Swoosh */}
        <div className="pt-2 sm:pt-4 max-w-[185px]">
          <h2 className="text-[20px] sm:text-3xl font-extrabold text-[var(--ink-primary)] tracking-tight leading-[1.12] line-clamp-3">
            {activeItem.name}
          </h2>
          <svg
            viewBox="0 0 120 8"
            className="mt-2 w-28 h-2 text-[#9333EA] overflow-visible"
            aria-hidden="true"
          >
            <path
              d="M2 5 Q 58 1 118 5"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </div>

        {/* Lower-Right: 1-line Description, Price | Kcal Row, + Add & Dish Info Pills */}
        <div className="pb-2 sm:pb-4 space-y-3 pointer-events-auto max-w-[190px]">
          <p className="text-xs font-medium text-[var(--ink-secondary)] leading-snug line-clamp-2">
            {activeItem.description || nutrition.description}
          </p>

          <div className="flex items-center gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1 font-mono-nums font-extrabold text-[var(--ink-primary)]">
              <Utensils className="w-3.5 h-3.5 text-[#9333EA]" aria-hidden="true" />
              <span className="text-sm">₹{activeItem.priceInr}</span>
            </span>
            <span className="h-3.5 w-[1px] bg-[var(--hairline)]" aria-hidden="true" />
            <span className="inline-flex items-center gap-1 font-mono-nums font-semibold text-[var(--ink-secondary)]">
              <Flame className="w-3.5 h-3.5 text-[#9333EA]" aria-hidden="true" />
              <span>{nutrition.kcal} kcal</span>
            </span>
          </div>

          <div className="space-y-2 pt-0.5">
            {qty > 0 ? (
              <div className="w-full inline-flex items-center justify-between rounded-full bg-[var(--accent-purple)] text-white h-10 px-2 shadow-md">
                <button
                  type="button"
                  onClick={() => onUpdateQty(activeItem.id, -1)}
                  aria-label={`Decrease ${activeItem.name}`}
                  className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono-nums text-xs font-extrabold">{qty}</span>
                <button
                  type="button"
                  onClick={() => onUpdateQty(activeItem.id, 1)}
                  aria-label={`Increase ${activeItem.name}`}
                  className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onUpdateQty(activeItem.id, 1)}
                className="w-full h-10 px-4 rounded-full bg-[var(--accent-purple)] hover:bg-[var(--accent-purple-deep)] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-transform"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onInspectDish(activeItem)}
              className="w-full h-10 px-4 rounded-full bg-[var(--surface-card)] border border-[var(--hairline)] text-xs font-bold text-[var(--ink-primary)] inline-flex items-center justify-center gap-1.5 shadow-2xs hover:bg-[var(--surface-tile)] transition-colors"
            >
              <Info className="w-3.5 h-3.5 text-[#9333EA]" />
              <span>Dish Info</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
