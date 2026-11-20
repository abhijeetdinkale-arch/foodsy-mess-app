import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, ChevronDown } from 'lucide-react';
import { GenderType, LPU_MESSES, getHostelsForGender } from '../data/lpuCampus';
import { MealType } from '../data/messMenu';
import { FoodsyLogo } from './FoodsyLogo';
import { UserProfile } from './ProfileSetupModal';

interface OnboardingScreenProps {
  onComplete: (profile: UserProfile) => void;
  authUser?: { name?: string; email?: string } | null;
  onGoogleAuth?: () => Promise<{ error: unknown }>;
  onAppleAuth?: () => Promise<{ error: unknown }>;
}

const ALL_MEALS: { id: MealType; label: string; timing: string }[] = [
  { id: 'breakfast', label: 'Breakfast', timing: '07:30 – 09:30 AM' },
  { id: 'lunch', label: 'Lunch', timing: '11:30 – 03:00 PM' },
  { id: 'snacks', label: 'Snacks', timing: '05:00 – 06:30 PM' },
  { id: 'dinner', label: 'Dinner', timing: '07:30 – 09:30 PM' },
];

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0" aria-hidden="true">
    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
  </svg>
);

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onComplete,
  authUser,
  onGoogleAuth,
  onAppleAuth,
}) => {
  const [step, setStep] = useState<'auth' | 'identity' | 'mess'>(() =>
    authUser ? 'identity' : 'auth'
  );
  const [authMode, setAuthMode] = useState<'signup' | 'signin'>('signup');
  const [authMessage, setAuthMessage] = useState('');

  // Step 2: Name, Reg. No. & Gender
  const [name, setName] = useState(authUser?.name || '');
  const [regNumber, setRegNumber] = useState('');
  const [gender, setGender] = useState<GenderType>('male');

  // Step 3: Hostel, Mess Facility & Meals
  const [hostel, setHostel] = useState('BH-1');
  const [messNumber, setMessNumber] = useState('Hostel In-House Mess');
  const [messPlan, setMessPlan] = useState<MealType[]>([
    'breakfast',
    'lunch',
    'snacks',
    'dinner',
  ]);

  useEffect(() => {
    if (authUser) {
      setStep((prev) => (prev === 'auth' ? 'identity' : prev));
      if (authUser.name) {
        setName((prev) => prev || authUser.name || '');
      }
    }
  }, [authUser]);

  const handleGenderSelect = (g: GenderType) => {
    setGender(g);
    const list = getHostelsForGender(g);
    setHostel(list[0]?.id || (g === 'female' ? 'GH-1' : 'BH-1'));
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

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setAuthMessage('');
    const handler = provider === 'google' ? onGoogleAuth : onAppleAuth;
    if (!handler) {
      setStep('identity');
      return;
    }
    try {
      const res = await handler();
      if (res?.error) {
        setAuthMessage(
          `${provider === 'google' ? 'Google' : 'Apple'} sign-in needs OAuth setup in Supabase. Tap Continue below to start.`
        );
      }
    } catch {
      setAuthMessage('Could not start sign-in. Tap Continue below to start.');
    }
  };

  const handleIdentityNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !regNumber.trim()) return;
    setStep('mess');
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({
      name: name.trim(),
      regNumber: regNumber.trim(),
      gender,
      hostel,
      messNumber,
      messPlan,
      notificationsEnabled: false,
    });
  };

  // ==================== PAGE 1: MINIMAL WHITE & PURPLE LOGIN / SIGN UP ====================
  if (step === 'auth') {
    return (
      <div className="min-h-screen bg-[var(--accent-purple)] flex flex-col justify-between overflow-hidden">
        <header className="pt-safe px-6 pt-4 max-w-md w-full mx-auto flex items-center">
          <FoodsyLogo variant="light" />
        </header>

        <div className="flex flex-col items-center justify-center px-6 py-4">
          <img
            src="/launch-bowl.webp"
            alt="Foodsy fresh bowl"
            width={200}
            height={200}
            fetchPriority="high"
            decoding="async"
            className="w-44 h-44 sm:w-52 sm:h-52 object-contain select-none"
          />
        </div>

        <div className="rounded-t-[36px] bg-white text-[#09090B] px-6 pt-7 pb-9 shadow-[0_-12px_34px_rgba(0,0,0,0.18)]">
          <div className="max-w-md mx-auto">
            <div
              className="grid grid-cols-2 p-1 rounded-full bg-[#F2EFFA] mb-5"
              role="tablist"
              aria-label="Account mode"
            >
              {(['signup', 'signin'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  role="tab"
                  aria-selected={authMode === mode}
                  onClick={() => {
                    setAuthMode(mode);
                    setAuthMessage('');
                  }}
                  className={`min-h-[40px] rounded-full text-xs font-extrabold transition-all ${
                    authMode === mode
                      ? 'bg-[var(--accent-purple)] text-white shadow-xs'
                      : 'text-[#52525B]'
                  }`}
                >
                  {mode === 'signup' ? 'Sign Up' : 'Sign In'}
                </button>
              ))}
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#09090B]">
              {authMode === 'signup' ? 'Create account' : 'Sign in'}
            </h1>
            <p className="mt-1 text-xs text-[#52525B]">
              {authMode === 'signup'
                ? 'Daily mess menu & campus dining in one place.'
                : 'Welcome back to Foodsy.'}
            </p>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => handleOAuth('google')}
                className="w-full h-13 rounded-full bg-white hover:bg-[#F8F7FC] border border-black/12 text-[#09090B] text-sm font-bold flex items-center justify-center gap-2.5 shadow-2xs active:scale-[0.99] transition-all"
              >
                <GoogleIcon />
                <span>Continue with Google</span>
              </button>

              <button
                type="button"
                onClick={() => handleOAuth('apple')}
                className="w-full h-13 rounded-full bg-black hover:bg-[#181424] text-white text-sm font-bold flex items-center justify-center gap-2.5 shadow-md active:scale-[0.99] transition-all"
              >
                <AppleIcon />
                <span>Continue with Apple</span>
              </button>
            </div>

            {authMessage && (
              <p className="mt-3 text-xs text-center text-[var(--accent-purple-text)] font-medium">
                {authMessage}
              </p>
            )}

            <button
              type="button"
              onClick={() => setStep('identity')}
              className="mt-5 w-full py-2 text-xs font-bold text-[var(--accent-purple-text)] hover:underline text-center"
            >
              Continue without signing in →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== PAGE 2: NAME, REG NO. & GENDER ====================
  if (step === 'identity') {
    return (
      <div className="min-h-screen bg-[var(--accent-purple)] flex flex-col">
        <div className="pt-safe px-5 pt-4 pb-8 shrink-0">
          <div className="max-w-md mx-auto flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep('auth')}
              aria-label="Back"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <FoodsyLogo variant="light" />
            <span className="text-[11px] font-bold text-white/75">1 / 2</span>
          </div>
        </div>

        <div className="flex-1 rounded-t-[36px] bg-white text-[#09090B] px-6 pt-8 pb-10 shadow-[0_-12px_32px_rgba(0,0,0,0.18)]">
          <div className="max-w-md mx-auto">
            <h1 className="text-2xl font-extrabold tracking-tight">About you</h1>
            <p className="mt-1 text-xs text-[#52525B]">
              Enter your details to filter your hostel &amp; mess options.
            </p>

            <form onSubmit={handleIdentityNext} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="onboarding-name"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#52525B] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="onboarding-name"
                  type="text"
                  required
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-12 px-4 rounded-2xl bg-[#F8F7FC] border border-black/10 text-sm font-medium text-[#09090B] placeholder:text-[#52525B]/60 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
                />
              </div>

              <div>
                <label
                  htmlFor="onboarding-reg"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#52525B] mb-1.5"
                >
                  Registration Number
                </label>
                <input
                  id="onboarding-reg"
                  type="text"
                  inputMode="numeric"
                  required
                  placeholder="e.g. 12304567"
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  className="w-full h-12 px-4 rounded-2xl bg-[#F8F7FC] border border-black/10 text-sm font-medium text-[#09090B] placeholder:text-[#52525B]/60 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
                />
              </div>

              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#52525B] mb-2">
                  Gender
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {(['male', 'female'] as GenderType[]).map((g) => {
                    const active = gender === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => handleGenderSelect(g)}
                        className={`h-12 rounded-2xl text-sm font-bold border capitalize transition-all ${
                          active
                            ? 'bg-[var(--accent-purple)] text-white border-transparent shadow-sm'
                            : 'bg-[#F8F7FC] text-[#09090B] border-black/10 hover:bg-[#F2EFFA]'
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="mt-4 w-full h-13 rounded-full bg-[var(--accent-purple)] hover:bg-[var(--accent-purple-deep)] text-white text-sm font-extrabold active:scale-[0.98] transition-all shadow-md"
              >
                Next →
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ==================== PAGE 3: CLEAN OPTIONS FOR HOSTEL, MESS & MEALS ====================
  const hostelOptions = getHostelsForGender(gender);

  return (
    <div className="min-h-screen bg-[var(--accent-purple)] flex flex-col">
      <div className="pt-safe px-5 pt-4 pb-8 shrink-0">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={() => setStep('identity')}
            aria-label="Back"
            className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <FoodsyLogo variant="light" />
          <span className="text-[11px] font-bold text-white/75">2 / 2</span>
        </div>
      </div>

      <div className="flex-1 rounded-t-[36px] bg-white text-[#09090B] px-6 pt-8 pb-10 shadow-[0_-12px_32px_rgba(0,0,0,0.18)]">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-extrabold tracking-tight">Choose your mess</h1>
          <p className="mt-1 text-xs text-[#52525B]">
            Showing {gender === 'male' ? 'Boys' : 'Girls'} hostels &amp; campus options.
          </p>

          <form onSubmit={handleFinish} className="mt-6 space-y-5">
            {/* Hostel Dropdown */}
            <div>
              <label
                htmlFor="onboarding-hostel-select"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#52525B] mb-1.5"
              >
                Hostel
              </label>
              <div className="relative">
                <select
                  id="onboarding-hostel-select"
                  value={hostel}
                  onChange={(e) => setHostel(e.target.value)}
                  className="w-full h-12 pl-4 pr-10 rounded-2xl bg-[#F8F7FC] border border-black/10 text-sm font-semibold text-[#09090B] appearance-none focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
                >
                  {hostelOptions.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-4 h-4 text-[#52525B] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Mess Facility Dropdown */}
            <div>
              <label
                htmlFor="onboarding-mess-select"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#52525B] mb-1.5"
              >
                Mess Facility
              </label>
              <div className="relative">
                <select
                  id="onboarding-mess-select"
                  value={messNumber}
                  onChange={(e) => setMessNumber(e.target.value)}
                  className="w-full h-12 pl-4 pr-10 rounded-2xl bg-[#F8F7FC] border border-black/10 text-sm font-semibold text-[#09090B] appearance-none focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
                >
                  {LPU_MESSES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-4 h-4 text-[#52525B] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* loooongtalk-inspired Clean Hairline Meal Options */}
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#52525B] mb-2">
                Meals Included
              </span>
              <div className="rounded-2xl border border-black/10 divide-y divide-black/8 overflow-hidden bg-[#F8F7FC]">
                {ALL_MEALS.map((meal) => {
                  const isSelected = messPlan.includes(meal.id);
                  return (
                    <button
                      key={meal.id}
                      type="button"
                      onClick={() => toggleMeal(meal.id)}
                      className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F2EFFA]/70 transition-colors"
                    >
                      <div>
                        <span className="text-sm font-bold text-[#09090B] block">
                          {meal.label}
                        </span>
                        <span className="text-[11px] text-[#52525B] font-mono-nums">
                          {meal.timing}
                        </span>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                          isSelected
                            ? 'bg-[var(--accent-purple)] border-[var(--accent-purple)] text-white'
                            : 'bg-white border-black/20'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-13 rounded-full bg-[var(--accent-purple)] hover:bg-[var(--accent-purple-deep)] text-white text-sm font-extrabold active:scale-[0.98] transition-all shadow-md"
            >
              Finish Setup
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
