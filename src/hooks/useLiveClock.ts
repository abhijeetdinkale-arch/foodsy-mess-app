import { useEffect, useState } from 'react';

/**
 * Shared 60-second live clock synced with browser focus & visibility changes.
 */
export function useLiveClock(intervalMs = 60000): Date {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const syncClock = () => setNow(new Date());
    const timer = setInterval(syncClock, intervalMs);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncClock();
      }
    };

    window.addEventListener('focus', syncClock);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', syncClock);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [intervalMs]);

  return now;
}
