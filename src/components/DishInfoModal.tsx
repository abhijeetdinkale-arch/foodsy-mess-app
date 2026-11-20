import React, { useEffect } from 'react';
import { ArrowLeft, Clock, Flame, Heart, Minus, Plus, Star } from 'lucide-react';
import { DishCategory } from '../data/messMenu';
import { getDishNutritionProfile } from '../data/dishNutrition';
import { DishTileArt, getDishPhotoSrc } from './DishArtwork';

interface DishInfoModalProps {
  isOpen: boolean;
  name: string;
  category: DishCategory;
  badgeText?: string;
  subtitleText?: string;
  description?: string;
  accompaniment?: string;
  tags?: string[];
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  priceInr?: number;
  trayQty?: number;
  onIncrementTray?: () => void;
  onDecrementTray?: () => void;
  onClose: () => void;
}

export const DishInfoModal: React.FC<DishInfoModalProps> = ({
  isOpen,
  name,
  category,
  badgeText,
  subtitleText,
  description,
  accompaniment,
  tags,
  isFavorite = false,
  onToggleFavorite,
  priceInr,
  trayQty = 0,
  onIncrementTray,
  onDecrementTray,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const photoSrc = getDishPhotoSrc(name);
  const info = getDishNutritionProfile(name, category, description, accompaniment);
  const isShopMode = typeof priceInr === 'number' && !!onIncrementTray;
  const prepTimeLabel = isShopMode ? '12–15 min' : 'Served fresh';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${name} nutrition and details`}
      className="fixed inset-0 z-[70] bg-[var(--accent-purple)] overflow-y-auto overscroll-contain flex flex-col"
    >
      {/* Top Safe-Area Controls */}
      <div className="sticky top-0 z-30 pt-safe pb-2 px-4 sm:px-6 bg-[var(--accent-purple)]">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Go back"
            className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          {onToggleFavorite ? (
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label={isFavorite ? `Remove ${name} from favorites` : `Favorite ${name}`}
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors active:scale-95"
            >
              <Heart
                className={`w-4 h-4 ${isFavorite ? 'text-white fill-white' : 'text-white'}`}
              />
            </button>
          ) : (
            subtitleText && (
              <span className="px-3.5 py-1.5 rounded-full bg-black/30 text-white text-xs font-bold truncate max-w-[200px]">
                {subtitleText}
              </span>
            )
          )}
        </div>
      </div>

      {/* Pinterest Video + Foodsy Style Split Purple Hero (Title/Price Left + Big Dish Plate Right) */}
      <div className="px-5 sm:px-6 pt-2 pb-11 shrink-0">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1 text-white space-y-2">
            {badgeText && (
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-purple-100 text-[10px] font-bold uppercase tracking-wider">
                {badgeText}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              {name}
            </h1>
            <p className="text-xs text-purple-200 line-clamp-2 leading-relaxed">
              {accompaniment ? `Served with ${accompaniment}` : info.description}
            </p>
            <div className="pt-1 flex items-center gap-2.5">
              {isShopMode ? (
                <span className="font-mono-nums text-lg font-extrabold text-white">
                  ₹{priceInr}
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-white/15 text-xs font-bold font-mono-nums text-white">
                  {info.servingLabel}
                </span>
              )}
              {isShopMode && (
                <button
                  type="button"
                  onClick={onIncrementTray}
                  className="px-3.5 py-1.5 rounded-full bg-white text-[#09090B] text-xs font-extrabold shadow-xs active:scale-95 transition-transform"
                >
                  {trayQty > 0 ? `${trayQty} Added` : 'Order Now'}
                </button>
              )}
            </div>
          </div>

          <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-white/15 border border-white/20 p-2 flex items-center justify-center shadow-[0_18px_38px_rgba(0,0,0,0.3)] shrink-0 overflow-hidden">
            {photoSrc ? (
              <img
                src={photoSrc}
                alt={name}
                width={176}
                height={176}
                className="w-full h-full object-contain rounded-full select-none"
              />
            ) : (
              <DishTileArt category={category} name={name} sizeClassName="w-28 h-28" />
            )}
          </div>
        </div>
      </div>

      {/* Curved Sheet (Video's Clean 3-Stat Icons + Ingredients + Nutrition + Bottom Action) */}
      <div className="relative z-10 flex-1 rounded-t-[34px] bg-[var(--canvas-bg)] -mt-6 px-5 sm:px-7 pt-7 pb-8 shadow-[0_-12px_32px_rgba(0,0,0,0.18)] flex flex-col justify-between">
        <div className="max-w-xl w-full mx-auto space-y-5">
          {/* 3-Stat Row (Time · Kcal · Rating/Portion) */}
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--surface-card)] border border-[var(--hairline)] px-4 py-3 text-xs font-bold text-[var(--ink-primary)]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[var(--accent-purple-bright)]" aria-hidden="true" />
              <span>{prepTimeLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono-nums">
              <Flame className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
              <span>{info.kcal} kcal</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono-nums">
              <Star className="w-4 h-4 text-[#EAB308] fill-[#EAB308]" aria-hidden="true" />
              <span>{info.servingLabel}</span>
            </span>
          </div>

          {/* Ingredients & Description */}
          <div>
            <h2 className="text-base font-extrabold text-[var(--ink-primary)] tracking-tight">
              Ingredients &amp; Notes
            </h2>
            <p className="mt-1.5 text-sm text-[var(--ink-secondary)] leading-relaxed">
              {info.description}
            </p>
            <p className="mt-2 text-xs text-[var(--ink-secondary)] leading-relaxed">
              <span className="font-bold text-[var(--ink-primary)]">Key ingredients: </span>
              {info.ingredients}
            </p>

            {tags && tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {tags.slice(0, 5).map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-full bg-[var(--surface-tile)] text-[11px] font-semibold text-[var(--ink-secondary)] capitalize"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 4-Column Estimated Nutrition */}
          <div>
            <p className="text-xs font-bold text-[var(--ink-primary)] mb-2">
              Estimated nutrition per serving
            </p>
            <div className="grid grid-cols-4 gap-2 rounded-2xl bg-[var(--surface-card)] border border-[var(--hairline)] px-3 py-3 text-center">
              <div>
                <p className="font-mono-nums text-base font-extrabold text-[var(--ink-primary)]">
                  {info.kcal}
                </p>
                <p className="text-[11px] font-medium text-[var(--ink-secondary)]">Kcal</p>
              </div>
              <div>
                <p className="font-mono-nums text-base font-extrabold text-[var(--ink-primary)]">
                  {info.proteinG}g
                </p>
                <p className="text-[11px] font-medium text-[var(--ink-secondary)]">Protein</p>
              </div>
              <div>
                <p className="font-mono-nums text-base font-extrabold text-[var(--ink-primary)]">
                  {info.fatG}g
                </p>
                <p className="text-[11px] font-medium text-[var(--ink-secondary)]">Fat</p>
              </div>
              <div>
                <p className="font-mono-nums text-base font-extrabold text-[var(--ink-primary)]">
                  {info.carbsG}g
                </p>
                <p className="text-[11px] font-medium text-[var(--ink-secondary)]">Carbs</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Sticky Stepper + Add to Tray / Favorite Pill */}
        <div className="max-w-xl w-full mx-auto pt-6 pb-safe">
          {isShopMode ? (
            <div className="flex items-center gap-2.5">
              <div className="h-13 px-2 rounded-full bg-[var(--surface-card)] border border-[var(--hairline)] flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onDecrementTray}
                  disabled={trayQty <= 0}
                  aria-label={`Remove one ${name}`}
                  className="w-9 h-9 rounded-full bg-[var(--surface-tile)] text-[var(--ink-primary)] flex items-center justify-center disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-mono-nums text-sm font-extrabold min-w-[22px] text-center text-[var(--ink-primary)]">
                  {String(trayQty || 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={onIncrementTray}
                  aria-label={`Add one more ${name}`}
                  className="w-9 h-9 rounded-full bg-[var(--surface-tile)] text-[var(--ink-primary)] flex items-center justify-center"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (trayQty === 0 && onIncrementTray) {
                    onIncrementTray();
                  } else {
                    onClose();
                  }
                }}
                className="flex-1 h-13 rounded-full bg-[var(--accent-amoled)] hover:bg-[var(--accent-amoled-hover)] text-[var(--accent-amoled-ink)] text-sm font-extrabold flex items-center justify-center gap-2 shadow-lg active:scale-[0.99] transition-transform"
              >
                <span>
                  {trayQty > 0
                    ? `Done · ₹${priceInr * trayQty}`
                    : `Add to Tray · ₹${priceInr}`}
                </span>
              </button>
            </div>
          ) : (
            onToggleFavorite && (
              <button
                type="button"
                onClick={onToggleFavorite}
                className={`w-full h-13 rounded-full text-sm font-extrabold flex items-center justify-center gap-2 shadow-lg active:scale-[0.99] transition-all ${
                  isFavorite
                    ? 'bg-[var(--accent-purple)] text-white'
                    : 'bg-[var(--accent-amoled)] hover:bg-[var(--accent-amoled-hover)] text-[var(--accent-amoled-ink)]'
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${isFavorite ? 'fill-white text-white' : ''}`}
                  aria-hidden="true"
                />
                <span>{isFavorite ? 'Saved in Favorites' : 'Favorite This Dish'}</span>
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
};
