import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Megaphone } from 'lucide-react';
import { SponsorConfig, recordSponsorClick } from '../services/sponsorService';

interface SponsorBannerProps {
  sponsor: SponsorConfig;
}

export const SponsorBanner: React.FC<SponsorBannerProps> = ({ sponsor }) => {
  const [copied, setCopied] = useState(false);

  if (!sponsor.enabled) {
    return null;
  }

  const handleCopyCode = async () => {
    if (!sponsor.promoCode) return;
    try {
      await navigator.clipboard.writeText(sponsor.promoCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be restricted
    }
  };

  const handleOpenOffer = () => {
    recordSponsorClick();
    if (sponsor.ctaUrl) {
      window.open(sponsor.ctaUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <aside
      aria-label="Sponsored Campus Partner Banner"
      className="relative overflow-hidden rounded-[24px] bg-[var(--accent-purple)] text-white p-4 sm:p-5 shadow-sm border border-white/10"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-purple-200">
            <span>{sponsor.badgeLabel || 'Offers'}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{sponsor.sponsorName}</span>
          </div>

          <h2 className="mt-1 text-base sm:text-lg font-extrabold text-white tracking-tight leading-snug line-clamp-1">
            {sponsor.headline}
          </h2>

          <p className="mt-0.5 text-xs text-white/85 line-clamp-1">
            {sponsor.offerText}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleOpenOffer}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-4 py-1.5 rounded-full bg-white hover:bg-white/95 text-[#09090B] text-xs font-extrabold transition-colors shrink-0"
            >
              <span>{sponsor.ctaLabel}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </button>

            {sponsor.promoCode && (
              <button
                type="button"
                onClick={handleCopyCode}
                aria-label={`Copy promo code ${sponsor.promoCode}`}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold text-white transition-colors"
              >
                <span className="font-mono-nums tracking-wider">{sponsor.promoCode}</span>
                {copied ? (
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5 opacity-85" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>

        {sponsor.imageUrl ? (
          <img
            src={sponsor.imageUrl}
            alt={sponsor.sponsorName}
            width={84}
            height={84}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover bg-black/30 border border-white/15 shrink-0"
          />
        ) : (
          <div
            aria-hidden="true"
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/12 border border-white/15 flex items-center justify-center text-white shrink-0"
          >
            <Megaphone className="w-7 h-7" />
          </div>
        )}
      </div>
    </aside>
  );
};
