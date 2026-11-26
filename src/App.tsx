import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import {
  ArrowLeft,
  LayoutGrid,
  Moon,
  Store,
  Sun,
  User,
  Utensils,
} from 'lucide-react';
import {
  DAY_NAMES,
  DayIndex,
  MealType,
  SeasonKey,
  WeekNumber,
  getLiveMealStatus,
  resolveDayMeal,
} from './data/messMenu';
import { CampusShop } from './data/campusShops';
import { DailySpotlightAd } from './components/DailySpotlightAd';
import { FoodsyLogo } from './components/FoodsyLogo';
import { MealDetailSheet } from './components/MealDetailSheet';
import { OnboardingScreen } from './components/OnboardingScreen';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import { ProfileSetupModal, UserProfile } from './components/ProfileSetupModal';
import { useAuth } from './hooks/useAuth';
import { useBookings } from './hooks/useBookings';
import { useLiveClock } from './hooks/useLiveClock';
import { useMessState } from './hooks/useMessState';
import {
  cancelAllMealNotifications,
  scheduleMealNotifications,
} from './services/notificationService';
import { fetchRemoteShops, getCachedShops } from './services/shopsService';
import {
  SponsorConfig,
  fetchRemoteSponsor,
  getCachedSponsor,
  markDailyAdShown,
  shouldShowDailyAd,
} from './services/sponsorService';
import { requestPinWidget, syncWidgetData } from './services/widgetService';

const ShopsView = lazy(() =>
  import('./components/ShopsView').then((m) => ({ default: m.ShopsView }))
);
const BookingsView = lazy(() =>
  import('./components/BookingsView').then((m) => ({ default: m.BookingsView }))
);
const WeeklyMatrixView = lazy(() =>
  import('./components/WeeklyMatrixView').then((m) => ({ default: m.WeeklyMatrixView }))
);
const ServicesView = lazy(() =>
  import('./components/ServicesView').then((m) => ({ default: m.ServicesView }))
);
const SearchView = lazy(() =>
  import('./components/SearchView').then((m) => ({ default: m.SearchView }))
);
const VendorView = lazy(() =>
  import('./components/VendorView').then((m) => ({ default: m.VendorView }))
);

type ActiveTab = 'today' | 'shops' | 'bookings' | 'week' | 'services' | 'search' | 'vendor';

const MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'snacks', 'dinner'];

function TabLoadingFallback() {
  return (
    <div className="rounded-[28px] bg-[var(--surface-card)] border border-[var(--hairline)] p-8 text-center text-xs font-semibold text-[var(--ink-secondary)]">
      Loading...
    </div>
  );
}

export default function App() {
  const {
    userProfile,
    saveProfile,
    favorites,
    toggleFavorite,
    likedShopIds,
    toggleLikedShop,
    flipWeekParity,
    setFlipWeekParity,
    themeMode,
    toggleThemeMode,
  } = useMessState();

  const {
    isConfigured: isSupabaseConfigured,
    user,
    signInWithGoogle,
    signInWithApple,
    signInWithMagicLink,
    signOut,
  } = useAuth();

  const {
    bookings,
    activeCount: activeBookingsCount,
    createBooking,
    updateBookingStatus,
    cancelBooking,
  } = useBookings(user?.id);

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const activeMealOrder: MealType[] = useMemo(() => {
    if (userProfile?.messPlan && userProfile.messPlan.length > 0) {
      return userProfile.messPlan;
    }
    return MEAL_ORDER;
  }, [userProfile?.messPlan]);

  const now = useLiveClock(60000);
  const liveStatus = useMemo(
    () => getLiveMealStatus(now, flipWeekParity),
    [now, flipWeekParity]
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('today');
  const [selectedWeek, setSelectedWeek] = useState<WeekNumber>(() =>
    liveStatus.isServingNow ? liveStatus.week : liveStatus.upNextWeek
  );
  const [selectedDay, setSelectedDay] = useState<DayIndex>(() =>
    liveStatus.isServingNow ? liveStatus.dayIndex : liveStatus.upNextDayIndex
  );
  const [season, setSeason] = useState<SeasonKey>(liveStatus.season);
  const [focusedMeal, setFocusedMeal] = useState<MealType>(() =>
    liveStatus.isServingNow
      ? liveStatus.activeOrNextMeal
      : activeMealOrder.includes(liveStatus.upNextMeal)
        ? liveStatus.upNextMeal
        : activeMealOrder[0]
  );
  const [detailMeal, setDetailMeal] = useState<MealType | null>(null);

  const [sponsor, setSponsor] = useState<SponsorConfig>(() => getCachedSponsor());
  const [showDailyAd, setShowDailyAd] = useState(false);
  const [showWidgetPrompt, setShowWidgetPrompt] = useState(false);
  const [widgetPromptMessage, setWidgetPromptMessage] = useState('');
  const [shops, setShops] = useState<CampusShop[]>(() => getCachedShops());
  const [activeShopId, setActiveShopId] = useState<string | null>(null);

  const prevLiveDayRef = useRef<{ week: WeekNumber; dayIndex: DayIndex }>({
    week: liveStatus.week,
    dayIndex: liveStatus.dayIndex,
  });
  const prevLiveMealRef = useRef<MealType>(liveStatus.activeOrNextMeal);

  useEffect(() => {
    let cancelled = false;
    const runFetch = () => {
      if (cancelled) return;
      fetchRemoteSponsor().then((cfg) => {
        if (!cancelled) setSponsor(cfg);
      });
      fetchRemoteShops().then((list) => {
        if (!cancelled) setShops(list);
      });
    };

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof w.requestIdleCallback === 'function') {
      const idleId = w.requestIdleCallback(runFetch, { timeout: 900 });
      return () => {
        cancelled = true;
        w.cancelIdleCallback?.(idleId);
      };
    }

    const timerId = window.setTimeout(runFetch, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    if (!userProfile || !Capacitor.isNativePlatform()) return;
    try {
      if (localStorage.getItem('foodsy_widget_prompted_v1')) return;
    } catch {
      return;
    }
    const timer = window.setTimeout(() => {
      setShowWidgetPrompt(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [userProfile]);

  useEffect(() => {
    if (!userProfile || !sponsor.enabled) return;
    if (shouldShowDailyAd()) {
      markDailyAdShown();
      setShowDailyAd(true);
    }
  }, [userProfile, sponsor.enabled]);

  // One-time native edge-to-edge & back button setup
  const backHandlerStateRef = useRef({
    activeShopId,
    detailMeal,
    isProfileModalOpen,
    activeTab,
  });
  backHandlerStateRef.current = {
    activeShopId,
    detailMeal,
    isProfileModalOpen,
    activeTab,
  };

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    document.documentElement.setAttribute('data-native', 'true');
    StatusBar.setOverlaysWebView({ overlay: true }).catch(() => {});
    StatusBar.setBackgroundColor({ color: '#00000000' }).catch(() => {});

    const backListener = CapApp.addListener('backButton', () => {
      const s = backHandlerStateRef.current;
      if (s.activeShopId) {
        setActiveShopId(null);
      } else if (s.detailMeal) {
        setDetailMeal(null);
      } else if (s.isProfileModalOpen) {
        setIsProfileModalOpen(false);
      } else if (s.activeTab === 'bookings') {
        setActiveTab('shops');
      } else if (s.activeTab !== 'today') {
        setActiveTab('today');
      } else {
        CapApp.exitApp();
      }
    });

    return () => {
      backListener.then((h) => h.remove()).catch(() => {});
    };
  }, []);

  // Update only status bar icon contrast when dark/light header changes
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const isDarkHeader =
      !userProfile ||
      activeTab === 'today' ||
      activeTab === 'shops' ||
      !!detailMeal ||
      !!activeShopId ||
      themeMode === 'amoled';
    StatusBar.setStyle({ style: isDarkHeader ? Style.Dark : Style.Light }).catch(() => {});
  }, [userProfile, activeTab, detailMeal, activeShopId, themeMode]);

  useEffect(() => {
    setSeason(liveStatus.season);
    const prev = prevLiveDayRef.current;
    const rolledOver =
      prev.week !== liveStatus.week || prev.dayIndex !== liveStatus.dayIndex;
    if (rolledOver) {
      if (selectedWeek === prev.week && selectedDay === prev.dayIndex) {
        setSelectedWeek(liveStatus.week);
        setSelectedDay(liveStatus.dayIndex);
      }
      prevLiveDayRef.current = {
        week: liveStatus.week,
        dayIndex: liveStatus.dayIndex,
      };
    }
    const prevMeal = prevLiveMealRef.current;
    if (prevMeal !== liveStatus.activeOrNextMeal) {
      prevLiveMealRef.current = liveStatus.activeOrNextMeal;
      const targetMeal = activeMealOrder.includes(liveStatus.activeOrNextMeal)
        ? liveStatus.activeOrNextMeal
        : activeMealOrder[0];
      setFocusedMeal(targetMeal);
    }
  }, [
    liveStatus.week,
    liveStatus.dayIndex,
    liveStatus.season,
    liveStatus.activeOrNextMeal,
    activeMealOrder,
    selectedWeek,
    selectedDay,
  ]);

  useEffect(() => {
    if (!activeMealOrder.includes(focusedMeal)) {
      setFocusedMeal(activeMealOrder[0]);
    }
  }, [activeMealOrder, focusedMeal]);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      syncWidgetData(userProfile, flipWeekParity);
    }, 300);
    return () => window.clearTimeout(timerId);
  }, [liveStatus.dayIndex, liveStatus.activeOrNextMeal, userProfile, flipWeekParity]);

  const handleSaveProfile = (profile: UserProfile) => {
    const isInitialOnboarding = !userProfile;
    saveProfile(profile);
    if (profile.notificationsEnabled) {
      scheduleMealNotifications(
        profile.messPlan,
        profile.messNumber,
        profile.hostel,
        favorites,
        flipWeekParity
      );
    } else {
      cancelAllMealNotifications();
    }
    if (isInitialOnboarding) {
      setSelectedWeek(liveStatus.isServingNow ? liveStatus.week : liveStatus.upNextWeek);
      setSelectedDay(liveStatus.isServingNow ? liveStatus.dayIndex : liveStatus.upNextDayIndex);
      setFocusedMeal(liveStatus.isServingNow ? liveStatus.activeOrNextMeal : liveStatus.upNextMeal);
      setDetailMeal(null);
    }
    syncWidgetData(profile, flipWeekParity);
  };

  const dayMealPlans = useMemo(
    () => activeMealOrder.map((m) => resolveDayMeal(selectedWeek, selectedDay, m, season)),
    [selectedWeek, selectedDay, season, activeMealOrder]
  );

  const focusedPlan = useMemo(
    () => dayMealPlans.find((p) => p.mealType === focusedMeal) || dayMealPlans[0],
    [dayMealPlans, focusedMeal]
  );

  const detailPlan = useMemo(
    () =>
      detailMeal
        ? dayMealPlans.find((p) => p.mealType === detailMeal) ||
          resolveDayMeal(selectedWeek, selectedDay, detailMeal, season)
        : null,
    [detailMeal, dayMealPlans, selectedWeek, selectedDay, season]
  );

  const isViewingToday =
    selectedWeek === liveStatus.week && selectedDay === liveStatus.dayIndex;

  const dateKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const fullDateLabel = useMemo(() => {
    const dayNum = now.getDate();
    const monthShort = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(now);
    return `${DAY_NAMES[now.getDay() as DayIndex]}, ${dayNum} ${monthShort}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateKey]);

  const handleJumpToNow = () => {
    const latest = getLiveMealStatus(new Date(), flipWeekParity);
    setSelectedWeek(latest.week);
    setSelectedDay(latest.dayIndex);
    setSeason(latest.season);
    setActiveTab('today');
    const targetMeal = activeMealOrder.includes(latest.activeOrNextMeal)
      ? latest.activeOrNextMeal
      : activeMealOrder[0];
    setFocusedMeal(targetMeal);
    setDetailMeal(null);
  };

  const handleJumpToMeal = (
    week: WeekNumber,
    dayIndex: DayIndex,
    mealType: MealType
  ) => {
    setSelectedWeek(week);
    setSelectedDay(dayIndex);
    setFocusedMeal(mealType);
    setActiveTab('today');
    setDetailMeal(mealType);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!userProfile) {
    return (
      <>
        <OfflineIndicator />
        <OnboardingScreen
          onComplete={handleSaveProfile}
          authUser={
            user
              ? {
                  name:
                    (user.user_metadata?.full_name as string | undefined) ||
                    (user.user_metadata?.name as string | undefined),
                  email: user.email,
                }
              : null
          }
          onGoogleAuth={signInWithGoogle}
          onAppleAuth={signInWithApple}
        />
      </>
    );
  }

  const dismissWidgetPrompt = () => {
    try {
      localStorage.setItem('foodsy_widget_prompted_v1', '1');
    } catch {
      // Ignore storage errors
    }
    setShowWidgetPrompt(false);
    setWidgetPromptMessage('');
  };

  const isPurpleHeroTab = activeTab === 'today' || activeTab === 'shops';

  const headerActionButtonClass = isPurpleHeroTab
    ? 'w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors'
    : 'w-10 h-10 rounded-full bg-[var(--surface-card)] hover:bg-[var(--surface-tile)] border border-[var(--hairline)] text-[var(--ink-primary)] flex items-center justify-center transition-colors';

  const headerActionsNode = (
    <>
      <button
        type="button"
        onClick={toggleThemeMode}
        aria-label={themeMode === 'amoled' ? 'Switch to clean white theme' : 'Switch to AMOLED black theme'}
        title={themeMode === 'amoled' ? 'Light Purple & White' : 'AMOLED Black'}
        className={headerActionButtonClass}
      >
        {themeMode === 'amoled' ? (
          <Sun className="w-4 h-4 text-[var(--accent-purple-bright)]" />
        ) : (
          <Moon className="w-4 h-4" />
        )}
      </button>

      <button
        type="button"
        onClick={() => setIsProfileModalOpen(true)}
        aria-label="Open Profile and Settings"
        title={`${userProfile.name || 'Profile'} · ${userProfile.hostel || 'Hostel'}`}
        className={headerActionButtonClass}
      >
        <User className="w-4 h-4" />
      </button>

      {!isPurpleHeroTab && <PWAInstallButton compact />}
    </>
  );

  return (
    <div
      className={`min-h-screen bg-[var(--canvas-bg)] text-[var(--ink-primary)] transition-colors ${
        isPurpleHeroTab ? '' : 'pb-28'
      }`}
    >
      <OfflineIndicator />

      {!isPurpleHeroTab && (
        <header className="sticky top-0 z-30 pt-safe bg-[var(--canvas-bg)] border-b border-[var(--hairline)]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-2 pb-2 flex items-center justify-between gap-2">
            {activeTab === 'search' ||
            activeTab === 'week' ||
            activeTab === 'services' ||
            activeTab === 'vendor' ||
            activeTab === 'bookings' ? (
              <button
                type="button"
                onClick={() => setActiveTab(activeTab === 'bookings' ? 'shops' : 'today')}
                className="inline-flex items-center gap-2 min-h-[42px] px-3.5 rounded-full bg-[var(--surface-card)] border border-[var(--hairline)] text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--surface-tile)] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{activeTab === 'bookings' ? 'Campus Food' : 'Mess Food'}</span>
              </button>
            ) : (
              <FoodsyLogo onClick={handleJumpToNow} />
            )}

            <div className="flex items-center gap-1.5 shrink-0">{headerActionsNode}</div>
          </div>
        </header>
      )}

      {activeTab === 'today' ? (
        <MealDetailSheet
          mode="home"
          plan={focusedPlan || null}
          dayIndex={selectedDay}
          dateLabel={isViewingToday ? fullDateLabel : DAY_NAMES[selectedDay]}
          isLiveNow={
            !!focusedPlan &&
            isViewingToday &&
            liveStatus.isServingNow &&
            liveStatus.activeOrNextMeal === focusedPlan.mealType
          }
          liveActiveMeal={
            isViewingToday && liveStatus.isServingNow ? liveStatus.activeOrNextMeal : undefined
          }
          mealOrder={activeMealOrder}
          onSelectMeal={setFocusedMeal}
          startsInLabel={
            focusedPlan &&
            isViewingToday &&
            !(liveStatus.isServingNow && liveStatus.activeOrNextMeal === focusedPlan.mealType) &&
            liveStatus.upNextMeal === focusedPlan.mealType
              ? liveStatus.countdownLabel
              : undefined
          }
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          sponsor={sponsor}
          headerActions={headerActionsNode}
          onLogoClick={handleJumpToNow}
        />
      ) : activeTab === 'shops' ? (
        <Suspense fallback={<TabLoadingFallback />}>
          <ShopsView
            now={now}
            shops={shops}
            sponsor={sponsor}
            activeShopId={activeShopId}
            onSelectShop={setActiveShopId}
            likedShopIds={likedShopIds}
            onToggleLikedShop={toggleLikedShop}
            activeBookingsCount={activeBookingsCount}
            onCreateBooking={createBooking}
            onGoToBookings={() => {
              setActiveTab('bookings');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            headerActions={headerActionsNode}
            onLogoClick={handleJumpToNow}
          />
        </Suspense>
      ) : (
        <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-3">
          <Suspense fallback={<TabLoadingFallback />}>

          {activeTab === 'bookings' && (
            <BookingsView
              bookings={bookings}
              onCancelBooking={cancelBooking}
              onOpenShop={(shopId) => {
                setActiveShopId(shopId);
                setActiveTab('shops');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onBrowseShops={() => {
                setActiveTab('shops');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activeTab === 'week' && (
            <WeeklyMatrixView
              week={selectedWeek}
              onWeekChange={setSelectedWeek}
              season={season}
              onSeasonChange={setSeason}
              todayWeek={liveStatus.week}
              todayDayIndex={liveStatus.dayIndex}
              onJumpToMeal={handleJumpToMeal}
              userMealPlan={activeMealOrder}
            />
          )}

          {activeTab === 'services' && <ServicesView />}

          {activeTab === 'search' && (
            <SearchView
              season={season}
              favorites={favorites}
              shops={shops}
              onToggleFavorite={toggleFavorite}
              onJumpToMeal={handleJumpToMeal}
              onOpenShop={(shopId) => {
                setActiveShopId(shopId);
                setActiveTab('shops');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activeTab === 'vendor' && (
            <VendorView
              shops={shops}
              bookings={bookings}
              onUpdateStatus={updateBookingStatus}
            />
          )}
          </Suspense>
        </main>
      )}

      {/* Clean 2-Tab Floating AMOLED Pill Nav (Mess Food | Campus Food) */}
      {!detailMeal && !activeShopId && (
        <nav
          aria-label="Primary navigation"
          className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-[320px] p-1.5 rounded-full border border-white/15 shadow-[0_18px_38px_-10px_rgba(0,0,0,0.45)] grid grid-cols-2 gap-1.5 ${
            themeMode === 'amoled' ? 'bg-[#14141B]' : 'bg-[#09090B]'
          }`}
        >
          {(
            [
              { id: 'today', label: 'Mess Food', Icon: Utensils },
              { id: 'shops', label: 'Campus Food', Icon: Store },
            ] as {
              id: 'today' | 'shops';
              label: string;
              Icon: React.ComponentType<{ className?: string }>;
            }[]
          ).map(({ id, label, Icon }) => {
            const active =
              id === 'today'
                ? activeTab !== 'shops' && activeTab !== 'bookings'
                : activeTab === 'shops' || activeTab === 'bookings';
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  window.scrollTo(0, 0);
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative min-h-[46px] px-3 py-2 rounded-full flex items-center justify-center gap-2 text-xs font-extrabold transition-colors ${
                  active
                    ? 'bg-white text-[#09090B] shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[var(--accent-purple)]' : 'text-zinc-400'
                  }`}
                  aria-hidden="true"
                />
                <span className="whitespace-nowrap">{label}</span>
                {id === 'shops' && activeBookingsCount > 0 && (
                  <span
                    className={`min-w-[16px] h-4 px-1 rounded-full text-[10px] font-mono-nums font-extrabold flex items-center justify-center ${
                      active
                        ? 'bg-[var(--accent-purple)] text-white'
                        : 'bg-[var(--accent-purple-bright)] text-white'
                    }`}
                  >
                    {activeBookingsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}

      <MealDetailSheet
        plan={detailPlan}
        dayIndex={selectedDay}
        dateLabel={isViewingToday ? fullDateLabel : DAY_NAMES[selectedDay]}
        isLiveNow={
          !!detailPlan &&
          isViewingToday &&
          liveStatus.isServingNow &&
          liveStatus.activeOrNextMeal === detailPlan.mealType
        }
        liveActiveMeal={
          isViewingToday && liveStatus.isServingNow ? liveStatus.activeOrNextMeal : undefined
        }
        mealOrder={activeMealOrder}
        onSelectMeal={(mealType) => {
          setFocusedMeal(mealType);
          setDetailMeal(mealType);
        }}
        startsInLabel={
          detailPlan &&
          isViewingToday &&
          !(liveStatus.isServingNow && liveStatus.activeOrNextMeal === detailPlan.mealType) &&
          liveStatus.upNextMeal === detailPlan.mealType
            ? liveStatus.countdownLabel
            : undefined
        }
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
        sponsor={sponsor}
        onClose={() => {
          setSelectedWeek(liveStatus.week);
          setSelectedDay(liveStatus.dayIndex);
          setDetailMeal(null);
        }}
      />

      <ProfileSetupModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        initialProfile={userProfile}
        onSave={handleSaveProfile}
        isFirstTime={false}
        themeMode={themeMode}
        onToggleThemeMode={toggleThemeMode}
        weekCycle={selectedWeek}
        onFlipWeekCycle={() => {
          setFlipWeekParity((prev) => {
            const next = !prev;
            const updated = getLiveMealStatus(now, next);
            setSelectedWeek(updated.week);
            setSelectedDay(updated.dayIndex);
            return next;
          });
        }}
        onAddWidget={Capacitor.isNativePlatform() ? requestPinWidget : undefined}
        onOpenSearch={() => {
          setActiveTab('search');
          window.scrollTo(0, 0);
        }}
        onOpenWeeklyMenu={() => {
          setActiveTab('week');
          window.scrollTo(0, 0);
        }}
        onOpenVendorConsole={() => {
          setActiveTab('vendor');
          window.scrollTo(0, 0);
        }}
        authState={{
          isConfigured: isSupabaseConfigured,
          userEmail: user?.email,
          onSignInEmail: (email) => signInWithMagicLink(email),
          onSignOut: () => {
            signOut();
          },
        }}
      />

      {showWidgetPrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add Foodsy Home Screen Widget"
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-sm rounded-[30px] overflow-hidden bg-[var(--surface-card)] border border-[var(--hairline)] shadow-2xl">
            <div className="bg-[var(--accent-purple)] text-white px-5 pt-5 pb-6 flex items-center gap-3.5">
              <span className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <LayoutGrid className="w-6 h-6 text-white" />
              </span>
              <div>
                <h2 className="text-lg font-extrabold tracking-tight">
                  Add Today&apos;s Menu Widget?
                </h2>
                <p className="text-xs text-purple-200 mt-0.5">
                  See live Mess meals right on your home screen.
                </p>
              </div>
            </div>

            <div className="p-5 space-y-3">
              {widgetPromptMessage && (
                <p className="text-xs font-medium text-[var(--accent-purple-text)] bg-[var(--accent-purple-soft)] rounded-xl px-3 py-2">
                  {widgetPromptMessage}
                </p>
              )}

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={dismissWidgetPrompt}
                  className="min-h-[44px] px-4 rounded-full border border-[var(--hairline)] text-xs font-bold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                >
                  Not Now
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const pinned = await requestPinWidget();
                    if (pinned) {
                      dismissWidgetPrompt();
                    } else {
                      setWidgetPromptMessage(
                        'Your launcher needs manual pin: long-press home screen → Widgets → drag Foodsy. Also saved inside Profile anytime.'
                      );
                    }
                  }}
                  className="flex-1 min-h-[44px] px-5 rounded-full bg-[var(--accent-amoled)] hover:bg-[var(--accent-amoled-hover)] text-[var(--accent-amoled-ink)] text-xs font-extrabold"
                >
                  Add Widget
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <DailySpotlightAd
        isOpen={showDailyAd}
        sponsor={sponsor}
        onClose={() => setShowDailyAd(false)}
      />
    </div>
  );
}
