export interface SponsorConfig {
  enabled: boolean;
  isPreview?: boolean;
  sponsorName: string;
  headline: string;
  offerText: string;
  promoCode?: string;
  ctaLabel: string;
  ctaUrl: string;
  imageUrl?: string;
  badgeLabel?: string;
}

// Configure VITE_SPONSOR_URL in .env (e.g. GitHub raw JSON, Cloudflare Pages, or Supabase)
// to update sponsors remotely for all users without releasing a new APK.
const SPONSOR_REMOTE_URL = import.meta.env.VITE_SPONSOR_URL || '';
const SPONSOR_CACHE_KEY = 'messmate_cached_sponsor';
const SPONSOR_CLICKS_KEY = 'messmate_sponsor_clicks';
const DAILY_AD_LAST_SHOWN_KEY = 'foodsy_daily_ad_last_shown';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export const DEFAULT_SPONSOR: SponsorConfig = {
  enabled: false,
  isPreview: true,
  badgeLabel: 'Campus Ad Space',
  sponsorName: 'Your Brand Here',
  headline: 'Feature your cafe or campus offer',
  offerText: 'Reach hostel students right when they check daily meals.',
  promoCode: 'FOODSY15',
  ctaLabel: 'Know More',
  ctaUrl: 'mailto:?subject=Foodsy%20Campus%20Sponsorship',
};

export function getCachedSponsor(): SponsorConfig {
  try {
    const raw = localStorage.getItem(SPONSOR_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SponsorConfig;
      if (parsed && typeof parsed.enabled === 'boolean') {
        return parsed;
      }
    }
  } catch {
    // Ignore invalid cache and fall back to default
  }
  return DEFAULT_SPONSOR;
}

export async function fetchRemoteSponsor(): Promise<SponsorConfig> {
  if (!SPONSOR_REMOTE_URL) {
    return getCachedSponsor();
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(SPONSOR_REMOTE_URL, {
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      return getCachedSponsor();
    }

    const data = (await res.json()) as SponsorConfig;
    if (data && typeof data.enabled === 'boolean' && data.sponsorName) {
      localStorage.setItem(SPONSOR_CACHE_KEY, JSON.stringify(data));
      return data;
    }
  } catch {
    // Offline or network error: gracefully use cached sponsor
  }

  return getCachedSponsor();
}

export function recordSponsorClick(): number {
  try {
    const current = Number(localStorage.getItem(SPONSOR_CLICKS_KEY) || '0');
    const next = Number.isFinite(current) ? current + 1 : 1;
    localStorage.setItem(SPONSOR_CLICKS_KEY, String(next));
    return next;
  } catch {
    return 1;
  }
}

export function shouldShowDailyAd(nowMs: number = Date.now()): boolean {
  try {
    const raw = localStorage.getItem(DAILY_AD_LAST_SHOWN_KEY);
    if (!raw) return true;
    const lastShown = Number(raw);
    if (!Number.isFinite(lastShown)) return true;
    return nowMs - lastShown >= ONE_DAY_MS;
  } catch {
    return false;
  }
}

export function markDailyAdShown(nowMs: number = Date.now()): void {
  try {
    localStorage.setItem(DAILY_AD_LAST_SHOWN_KEY, String(nowMs));
  } catch {
    // Ignore storage quota errors
  }
}
