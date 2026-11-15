/**
 * Lightweight zero-dependency PostHog analytics client.
 * Safely no-ops offline or when VITE_POSTHOG_KEY is unset.
 */
const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY || '';
const POSTHOG_HOST = (import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com').replace(
  /\/$/,
  ''
);
const ANON_ID_KEY = 'foodsy_anon_distinct_id';

function getDistinctId(): string {
  try {
    const existing = localStorage.getItem(ANON_ID_KEY);
    if (existing) return existing;
    const created = `fsy_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(ANON_ID_KEY, created);
    return created;
  } catch {
    return 'fsy_anon';
  }
}

export function trackEvent(
  event: string,
  properties: Record<string, string | number | boolean | undefined> = {}
): void {
  if (!POSTHOG_KEY || !navigator.onLine) return;

  const payload = {
    api_key: POSTHOG_KEY,
    event,
    distinct_id: getDistinctId(),
    properties: {
      ...properties,
      $lib: 'foodsy-lite',
    },
    timestamp: new Date().toISOString(),
  };

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      navigator.sendBeacon(`${POSTHOG_HOST}/capture/`, blob);
      return;
    }
    fetch(`${POSTHOG_HOST}/capture/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Never break UX on analytics failure
  }
}
