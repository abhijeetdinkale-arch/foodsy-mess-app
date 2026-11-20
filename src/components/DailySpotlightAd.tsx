import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Megaphone, X } from 'lucide-react';
import { SponsorConfig, recordSponsorClick } from '../services/sponsorService';

interface DailySpotlightAdProps {
  isOpen: boolean;
  sponsor: SponsorConfig;
  onClose: () => void;
}

export const DailySpotlightAd: React.FC<DailySpotlightAdProps> = ({
  isOpen,
  sponsor,
  onClose,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [isEngaged, setIsEngaged] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSecondsLeft(5);
    setIsEngaged(false);
    setCopied(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || isEngaged) return;
    if (secondsLeft <= 0) {
      onClose();
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [isOpen, isEngaged, secondsLeft, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !sponsor.enabled) {
    return null;
  }

  const handleKnowMore = () => {
    setIsEngaged(true);
    recordSponsorClick();
    if (sponsor.ctaUrl) {
      window.open(sponsor.ctaUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleCopyCode = async () => {
    setIsEngaged(true);
    if (!sponsor.promoCode) return;
    try {
      await navigator.clipboard.writeText(sponsor.promoCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be restricted
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Daily Campus Partner Spotlight"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-5"
    >
      <div className="relative w-full max-w-sm rounded-[32px] overflow-hidden bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-2xl border border-[var(--hairline)]">
        <div className="relative bg-[var(--accent-purple)] text-white px-5 pt-5 pb-6">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
              {sponsor.badgeLabel || 'Daily Partner'}
            </span>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close ad banner"
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full bg-white text-[#09090B] text-xs font-extrabold shadow-xs transition-colors"
            >
              {!isEngaged && (
                <span className="font-mono-nums text-[var(--accent-purple-bright)]">
                  {secondsLeft}s
                </span>
              )}
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 flex items-center gap-3.5">
            {sponsor.imageUrl ? (
              <img
                src={sponsor.imageUrl}
                alt={sponsor.sponsorName}
                width={56}
                height={56}
                className="w-14 h-14 rounded-2xl object-cover bg-black/30 border border-white/20 shrink-0"
              />
            ) : (
              <div
                aria-hidden="true"
                className="w-14 h-14 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-white shrink-0"
              >
                <Megaphone className="w-6 h-6" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold text-purple-200 truncate">
                {sponsor.sponsorName}
              </p>
              <h2 className="text-lg font-extrabold text-white leading-snug">
                {sponsor.headline}
              </h2>
            </div>
          </div>
        </div>

        <div className="p-5">
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
            {sponsor.offerText}
          </p>

          {sponsor.promoCode && (
            <button
              type="button"
              onClick={handleCopyCode}
              className="mt-4 w-full min-h-[44px] px-4 py-2 rounded-2xl bg-[var(--surface-tile)] border border-[var(--hairline)] flex items-center justify-between text-xs font-bold text-[var(--ink-primary)] transition-colors"
            >
              <span className="text-[var(--ink-secondary)]">Student Code</span>
              <span className="inline-flex items-center gap-2 font-mono-nums text-[var(--accent-purple-text)]">
                <span>{sponsor.promoCode}</span>
                {copied ? (
                  <Check className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
              </span>
            </button>
          )}

          <div className="mt-5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] px-4 rounded-full border border-[var(--hairline)] text-xs font-bold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-tile)] transition-colors"
            >
              Dismiss
            </button>

            <button
              type="button"
              onClick={handleKnowMore}
              className="flex-1 min-h-[46px] px-5 rounded-full bg-[var(--accent-amoled)] hover:bg-[var(--accent-amoled-hover)] text-[var(--accent-amoled-ink)] text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <span>Know More</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
