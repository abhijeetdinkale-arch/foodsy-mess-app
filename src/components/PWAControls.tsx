import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] px-4 py-2 text-xs font-semibold hover:bg-[var(--accent-amoled-hover)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 min-h-[40px]"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{compact ? 'Install' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--surface-card)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--surface-tile)] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add App</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-3xl bg-[var(--surface-card)] p-6 shadow-2xl border border-[var(--hairline)]">
              <div className="flex items-center justify-between">
                <h3 id="ios-install-title" className="text-lg font-bold text-[var(--ink-primary)]">
                  Install Foodsy
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--ink-secondary)] hover:bg-[var(--surface-tile)] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="mt-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
                Install on your phone for instant offline access inside the hostel mess:
              </p>
              <ol className="mt-4 space-y-2.5 text-sm text-[var(--ink-primary)]">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[var(--accent-purple)] text-white text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>Tap the Share icon in your browser toolbar.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[var(--accent-purple)] text-white text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>Scroll down and select Add to Home Screen.</span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full h-11 rounded-full bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] text-sm font-semibold hover:bg-[var(--accent-amoled-hover)] transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-[var(--accent-amoled)] px-4 py-2 text-xs font-medium text-[var(--accent-amoled-ink)] shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[var(--accent-purple-bright)]" aria-hidden="true" />
      <span>Offline mode: mess menu cached locally</span>
    </div>
  );
};
