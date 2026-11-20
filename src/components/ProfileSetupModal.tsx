import React, { useEffect, useState } from 'react';
import {
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  LayoutGrid,
  LogOut,
  Moon,
  Search,
  Store,
  Sun,
  User,
  X,
} from 'lucide-react';
import { GenderType, LPU_MESSES, getHostelsForGender } from '../data/lpuCampus';
import { MealType } from '../data/messMenu';
import { ThemeMode } from '../hooks/useMessState';
import { requestNotificationPermissions } from '../services/notificationService';
import { MealSketchArt } from './MealSketchArt';

export interface UserProfile {
  name: string;
  regNumber?: string;
  gender?: GenderType;
  hostel: string;
  messNumber: string;
  messPlan: MealType[];
  notificationsEnabled: boolean;
}

interface ProfileSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialProfile: UserProfile | null;
  onSave: (profile: UserProfile) => void;
  isFirstTime?: boolean;
  themeMode?: ThemeMode;
  onToggleThemeMode?: () => void;
  weekCycle?: 1 | 2;
  onFlipWeekCycle?: () => void;
  onAddWidget?: () => Promise<boolean>;
  onOpenSearch?: () => void;
  onOpenWeeklyMenu?: () => void;
  onOpenVendorConsole?: () => void;
  authState?: {
    isConfigured: boolean;
    userEmail?: string;
    onSignInEmail: (email: string) => Promise<{ error: unknown }>;
    onSignOut: () => void;
  };
}

const ALL_MEALS: { id: MealType; label: string; timing: string }[] = [
  { id: 'breakfast', label: 'Breakfast', timing: '07:30 AM – 09:30 AM' },
  { id: 'lunch', label: 'Lunch', timing: '11:30 AM – 03:00 PM' },
  { id: 'snacks', label: 'Evening Snacks', timing: '05:00 PM – 06:30 PM' },
  { id: 'dinner', label: 'Dinner', timing: '07:30 PM – 09:30 PM' },
];

export const ProfileSetupModal: React.FC<ProfileSetupModalProps> = ({
  isOpen,
  onClose,
  initialProfile,
  onSave,
  isFirstTime = false,
  themeMode = 'clean',
  onToggleThemeMode,
  weekCycle,
  onFlipWeekCycle,
  onAddWidget,
  onOpenSearch,
  onOpenWeeklyMenu,
  onOpenVendorConsole,
  authState,
}) => {
  const [name, setName] = useState(initialProfile?.name || '');
  const [regNumber, setRegNumber] = useState(initialProfile?.regNumber || '');
  const [gender, setGender] = useState<GenderType>(initialProfile?.gender || 'male');
  const [hostel, setHostel] = useState(initialProfile?.hostel || 'BH-1');
  const [messNumber, setMessNumber] = useState(
    initialProfile?.messNumber || 'Hostel In-House Mess'
  );
  const [authEmail, setAuthEmail] = useState('');
  const [authStatus, setAuthStatus] = useState<string>('');
  const [widgetNotice, setWidgetNotice] = useState<string>('');
  const [messPlan, setMessPlan] = useState<MealType[]>(
    initialProfile?.messPlan && initialProfile.messPlan.length > 0
      ? initialProfile.messPlan
      : ['breakfast', 'lunch', 'snacks', 'dinner']
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(
    Boolean(initialProfile?.notificationsEnabled)
  );

  useEffect(() => {
    if (!isOpen) return;
    const g: GenderType = initialProfile?.gender || 'male';
    setName(initialProfile?.name || '');
    setRegNumber(initialProfile?.regNumber || '');
    setGender(g);
    setHostel(initialProfile?.hostel || (g === 'female' ? 'GH-1' : 'BH-1'));
    setMessNumber(initialProfile?.messNumber || 'Hostel In-House Mess');
    setMessPlan(
      initialProfile?.messPlan && initialProfile.messPlan.length > 0
        ? initialProfile.messPlan
        : ['breakfast', 'lunch', 'snacks', 'dinner']
    );
    setNotificationsEnabled(Boolean(initialProfile?.notificationsEnabled));
    setWidgetNotice('');
  }, [isOpen, initialProfile]);

  useEffect(() => {
    if (!isOpen || isFirstTime) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, isFirstTime, onClose]);

  if (!isOpen) return null;

  const hostelOptions = getHostelsForGender(gender);
  const initials = (name || 'F')
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleGenderChange = (nextGender: GenderType) => {
    setGender(nextGender);
    const valid = getHostelsForGender(nextGender);
    if (!valid.some((h) => h.id === hostel)) {
      setHostel(valid[0]?.id || (nextGender === 'female' ? 'GH-1' : 'BH-1'));
    }
  };

  const toggleMeal = (mealId: MealType) => {
    setMessPlan((prev) =>
      prev.includes(mealId)
        ? prev.length > 1
          ? prev.filter((m) => m !== mealId)
          : prev
        : [...prev, mealId]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim(),
      regNumber: regNumber.trim() || undefined,
      gender,
      hostel,
      messNumber,
      messPlan,
      notificationsEnabled,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Profile and Settings"
    >
      <div className="w-full max-w-lg rounded-t-[32px] sm:rounded-[32px] bg-[var(--canvas-bg)] shadow-2xl border border-[var(--hairline)] max-h-[92vh] overflow-hidden flex flex-col">
        {/* Royal Purple Curved Profile Hero */}
        <div className="bg-[var(--accent-purple)] text-white px-5 pt-5 pb-9 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-base font-extrabold tracking-tight shrink-0">
                {initials || 'F'}
              </div>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight truncate">
                  {isFirstTime ? 'Welcome to Foodsy' : name.trim() || 'Student Profile'}
                </h2>
                <p className="mt-0.5 text-xs text-purple-200 truncate">
                  {[regNumber.trim(), hostel, messNumber].filter(Boolean).join(' · ')}
                </p>
              </div>
            </div>

            {!isFirstTime && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Curved White / AMOLED Scrollable Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain rounded-t-[28px] bg-[var(--canvas-bg)] -mt-5 px-5 pt-5 pb-6 space-y-5">
          {/* Quick Explore Pills */}
          {(onOpenSearch || onOpenWeeklyMenu) && (
            <div className="grid grid-cols-2 gap-2.5">
              {onOpenSearch && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSearch();
                  }}
                  className="flex items-center gap-2.5 p-3 rounded-2xl bg-[var(--surface-card)] border border-[var(--hairline)] text-left hover:bg-[var(--surface-tile)] transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-[var(--accent-purple-soft)] text-[var(--accent-purple-text)] flex items-center justify-center shrink-0">
                    <Search className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[var(--ink-primary)] truncate">
                      Search Dishes
                    </p>
                    <p className="text-[10px] text-[var(--ink-secondary)] truncate">
                      Mess &amp; cafes
                    </p>
                  </div>
                </button>
              )}

              {onOpenWeeklyMenu && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWeeklyMenu();
                  }}
                  className="flex items-center gap-2.5 p-3 rounded-2xl bg-[var(--surface-card)] border border-[var(--hairline)] text-left hover:bg-[var(--surface-tile)] transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-[var(--accent-purple-soft)] text-[var(--accent-purple-text)] flex items-center justify-center shrink-0">
                    <CalendarDays className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[var(--ink-primary)] truncate">
                      14-Day Menu
                    </p>
                    <p className="text-[10px] text-[var(--ink-secondary)] truncate">
                      Week 1 &amp; 2 plan
                    </p>
                  </div>
                </button>
              )}
            </div>
          )}

          {/* Grouped Preferences Card */}
          <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--hairline)] divide-y divide-[var(--hairline)] overflow-hidden">
            {onToggleThemeMode && (
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[var(--accent-purple-soft)] text-[var(--accent-purple-text)] flex items-center justify-center shrink-0">
                    {themeMode === 'amoled' ? (
                      <Moon className="w-4 h-4" />
                    ) : (
                      <Sun className="w-4 h-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--ink-primary)]">
                      {themeMode === 'amoled' ? 'AMOLED Black' : 'Purple & White'}
                    </p>
                    <p className="text-[11px] text-[var(--ink-secondary)]">Display appearance</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleThemeMode}
                  className="min-h-[34px] px-3.5 rounded-full bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] text-xs font-bold shrink-0"
                >
                  Switch
                </button>
              </div>
            )}

            {onAddWidget && (
              <div className="px-4 py-3 space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[var(--accent-purple-soft)] text-[var(--accent-purple-text)] flex items-center justify-center shrink-0">
                      <LayoutGrid className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--ink-primary)]">
                        Home Screen Widget
                      </p>
                      <p className="text-[11px] text-[var(--ink-secondary)]">
                        Live meals right on your screen
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await onAddWidget();
                      setWidgetNotice(
                        ok
                          ? 'Widget pin prompt opened on your launcher.'
                          : 'Long-press home screen → Widgets → drag Foodsy.'
                      );
                    }}
                    className="min-h-[34px] px-3.5 rounded-full bg-[var(--accent-purple)] text-white text-xs font-bold shrink-0"
                  >
                    Add
                  </button>
                </div>
                {widgetNotice && (
                  <p className="text-[11px] font-medium text-[var(--accent-purple-text)] pl-12">
                    {widgetNotice}
                  </p>
                )}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[var(--accent-purple-soft)] text-[var(--accent-purple-text)] flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[var(--ink-primary)]">
                    Meal &amp; ❤️ Dish Reminders
                  </p>
                  <p className="text-[11px] text-[var(--ink-secondary)]">
                    Alert 15 min before meals start
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!notificationsEnabled) {
                    await requestNotificationPermissions();
                  }
                  setNotificationsEnabled((prev) => !prev);
                }}
                className={`min-h-[34px] px-3.5 rounded-full text-xs font-bold shrink-0 transition-colors ${
                  notificationsEnabled
                    ? 'bg-[var(--accent-purple)] text-white'
                    : 'border border-[var(--hairline)] bg-[var(--surface-tile)] text-[var(--ink-primary)]'
                }`}
              >
                {notificationsEnabled ? 'On' : 'Off'}
              </button>
            </div>

            {onFlipWeekCycle && weekCycle && (
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[var(--ink-primary)]">
                    Mess Cycle · Week {weekCycle}
                  </p>
                  <p className="text-[11px] text-[var(--ink-secondary)]">
                    Auto-synced · flip if your hostel is opposite
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onFlipWeekCycle}
                  className="min-h-[34px] px-3.5 rounded-full border border-[var(--hairline)] bg-[var(--surface-tile)] text-[var(--ink-primary)] text-xs font-bold shrink-0"
                >
                  Use Wk {weekCycle === 1 ? 2 : 1}
                </button>
              </div>
            )}

            {onOpenVendorConsole && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenVendorConsole();
                }}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[var(--surface-tile)] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[var(--accent-purple-soft)] text-[var(--accent-purple-text)] flex items-center justify-center shrink-0">
                    <Store className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--ink-primary)]">Partner Console</p>
                    <p className="text-[11px] text-[var(--ink-secondary)]">
                      Manage campus shop bookings
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--ink-secondary)] shrink-0" />
              </button>
            )}
          </div>

          {authState?.isConfigured && (
            <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--hairline)] px-4 py-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[var(--ink-primary)] truncate">
                    {authState.userEmail ? authState.userEmail : 'Cloud Sync (Email)'}
                  </p>
                  <p className="text-[11px] text-[var(--ink-secondary)]">
                    {authState.userEmail
                      ? 'Bookings synced live'
                      : 'Sign in with email link to sync bookings'}
                  </p>
                </div>
                {authState.userEmail && (
                  <button
                    type="button"
                    onClick={authState.onSignOut}
                    className="min-h-[34px] px-3.5 rounded-full border border-[var(--hairline)] text-xs font-bold text-[var(--ink-primary)] inline-flex items-center gap-1 shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                )}
              </div>

              {!authState.userEmail && (
                <div className="flex items-center gap-2">
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@lpu.in"
                    aria-label="Email for login link"
                    className="flex-1 min-w-0 h-9 px-3 rounded-xl bg-[var(--surface-tile)] border border-[var(--hairline)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple-bright)]"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!authEmail.trim()) return;
                      setAuthStatus('Sending...');
                      const res = await authState.onSignInEmail(authEmail);
                      setAuthStatus(
                        res.error ? 'Could not send link — check email' : 'Magic link sent!'
                      );
                    }}
                    className="min-h-[36px] px-3.5 rounded-full bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] text-xs font-bold shrink-0"
                  >
                    Send Link
                  </button>
                </div>
              )}
              {authStatus && (
                <p className="text-[11px] font-semibold text-[var(--accent-purple-text)]">
                  {authStatus}
                </p>
              )}
            </div>
          )}

          {/* Student & Mess Details Card */}
          <form
            onSubmit={handleSave}
            className="rounded-2xl bg-[var(--surface-card)] border border-[var(--hairline)] p-4 space-y-4"
          >
            <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-purple-text)]">
              Hostel &amp; Meal Plan
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="foodsy-profile-name"
                  className="block text-[11px] font-bold text-[var(--ink-secondary)] uppercase tracking-wider mb-1"
                >
                  Your Name
                </label>
                <input
                  id="foodsy-profile-name"
                  type="text"
                  required
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-tile)] border border-[var(--hairline)] text-sm font-medium text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple-bright)]"
                />
              </div>

              <div>
                <label
                  htmlFor="foodsy-profile-reg"
                  className="block text-[11px] font-bold text-[var(--ink-secondary)] uppercase tracking-wider mb-1"
                >
                  Reg. Number
                </label>
                <input
                  id="foodsy-profile-reg"
                  type="text"
                  placeholder="e.g. 12304567"
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-tile)] border border-[var(--hairline)] text-sm font-medium text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple-bright)]"
                />
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-bold text-[var(--ink-secondary)] uppercase tracking-wider mb-1.5">
                Gender
              </span>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--surface-tile)]">
                {(['male', 'female'] as GenderType[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleGenderChange(g)}
                    className={`min-h-[36px] rounded-lg text-xs font-extrabold capitalize transition-colors ${
                      gender === g
                        ? 'bg-[var(--accent-purple)] text-white'
                        : 'text-[var(--ink-secondary)]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="foodsy-profile-hostel"
                  className="block text-[11px] font-bold text-[var(--ink-secondary)] uppercase tracking-wider mb-1"
                >
                  Hostel
                </label>
                <select
                  id="foodsy-profile-hostel"
                  value={hostel}
                  onChange={(e) => setHostel(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-tile)] border border-[var(--hairline)] text-sm font-medium text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple-bright)]"
                >
                  {hostelOptions.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="foodsy-profile-mess"
                  className="block text-[11px] font-bold text-[var(--ink-secondary)] uppercase tracking-wider mb-1"
                >
                  Mess Facility
                </label>
                <select
                  id="foodsy-profile-mess"
                  value={messNumber}
                  onChange={(e) => setMessNumber(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-tile)] border border-[var(--hairline)] text-sm font-medium text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple-bright)]"
                >
                  {LPU_MESSES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-bold text-[var(--ink-secondary)] uppercase tracking-wider mb-2">
                Meals Included
              </span>
              <div className="grid grid-cols-2 gap-2">
                {ALL_MEALS.map((meal) => {
                  const isSelected = messPlan.includes(meal.id);
                  return (
                    <button
                      key={meal.id}
                      type="button"
                      onClick={() => toggleMeal(meal.id)}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-colors ${
                        isSelected
                          ? 'bg-[var(--accent-purple-soft)] text-[var(--ink-primary)] border-[var(--accent-purple-bright)]/50'
                          : 'bg-[var(--surface-tile)] text-[var(--ink-primary)] border-[var(--hairline)]'
                      }`}
                    >
                      <MealSketchArt mealType={meal.id} active={isSelected} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold truncate">{meal.label}</span>
                          {isSelected && (
                            <span className="w-4 h-4 rounded-full bg-[var(--accent-purple-bright)] text-white flex items-center justify-center shrink-0">
                              <Check className="w-2.5 h-2.5" />
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-[var(--ink-secondary)] block mt-0.5 truncate">
                          {meal.timing}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-full bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)] text-sm font-bold hover:bg-[var(--accent-amoled-hover)] active:scale-[0.98] transition-all shadow-md flex items-center justify-center gap-2"
            >
              <User className="w-4 h-4" />
              <span>{isFirstTime ? 'Save & Open Foodsy' : 'Save Changes'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
