import React, { useState } from 'react';
import {
  ChevronRight,
  Clock,
  Coffee,
  Droplets,
  Leaf,
  Package,
  ShoppingBag,
  Soup,
} from 'lucide-react';
import {
  MEAL_TIMINGS,
  MESS_NOTES,
  MESS_SERVICES,
  MealType,
  MessServiceItem,
  UMS_OPT_IN_STEPS,
} from '../data/messMenu';

const SERVICE_ICONS: Record<MessServiceItem['iconKey'], React.ReactNode> = {
  soft: <Soup className="w-5 h-5 text-[var(--accent-purple-text)]" aria-hidden="true" />,
  packed: <ShoppingBag className="w-5 h-5 text-[var(--accent-purple-text)]" aria-hidden="true" />,
  lunchbox: <Package className="w-5 h-5 text-[var(--accent-purple-text)]" aria-hidden="true" />,
  satvik: <Leaf className="w-5 h-5 text-[var(--accent-purple-text)]" aria-hidden="true" />,
  warmwater: <Droplets className="w-5 h-5 text-[var(--accent-purple-text)]" aria-hidden="true" />,
  cafe: <Coffee className="w-5 h-5 text-[var(--accent-purple-text)]" aria-hidden="true" />,
};

export const ServicesView: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(0);

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] bg-[var(--surface-card)] border border-[var(--hairline)] p-5 sm:p-7 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <Clock className="w-5 h-5 text-[var(--accent-purple-bright)]" aria-hidden="true" />
          <h2 className="text-xl font-extrabold text-[var(--ink-primary)] tracking-tight">
            Official Mess Timings
          </h2>
        </div>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          Hostel Mess schedule for working days and Sundays / Holidays.
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--hairline)] text-xs font-semibold text-[var(--ink-secondary)]">
                <th className="py-3 pr-4">Meal</th>
                <th className="py-3 px-4">Working Days</th>
                <th className="py-3 pl-4">Sundays &amp; Holidays</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)] text-sm">
              {(['breakfast', 'lunch', 'snacks', 'dinner'] as MealType[]).map((m) => {
                const row = MEAL_TIMINGS[m];
                return (
                  <tr key={m} className="hover:bg-[var(--surface-tile)]/60 transition-colors">
                    <td className="py-3.5 pr-4 font-bold text-[var(--ink-primary)]">
                      {row.label}
                    </td>
                    <td className="py-3.5 px-4 font-mono-nums text-xs sm:text-sm text-[var(--ink-primary)] whitespace-nowrap">
                      {row.working}
                    </td>
                    <td className="py-3.5 pl-4 font-mono-nums text-xs sm:text-sm text-[var(--ink-secondary)] whitespace-nowrap">
                      {row.sunday}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-[28px] bg-[var(--surface-card)] border border-[var(--hairline)] p-5 sm:p-7 shadow-2xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-purple-text)]">
            Mess Services · 2026–2027
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-[var(--ink-primary)] tracking-tight">
            Special Mess Facilities
          </h2>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Special facilities available to hostel residents for busy schedules, recovery, and winters.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {MESS_SERVICES.map((svc) => (
            <div
              key={svc.id}
              className="rounded-2xl bg-[var(--surface-tile)] p-4 flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-full bg-[var(--surface-card)] flex items-center justify-center mb-3">
                  {SERVICE_ICONS[svc.iconKey]}
                </div>
                <h3 className="text-base font-bold text-[var(--ink-primary)]">{svc.title}</h3>
                <p className="mt-0.5 text-xs text-[var(--accent-purple-text)] font-semibold">
                  {svc.subtitle}
                </p>
                <p className="mt-2 text-xs text-[var(--ink-secondary)] leading-relaxed">
                  {svc.description}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-[var(--hairline)] text-[11px] font-medium text-[var(--ink-secondary)]">
                {svc.requiresUMS
                  ? 'Opt via UMS Portal'
                  : svc.winterOnly
                    ? 'Active during winters'
                    : svc.cashOnly
                      ? 'Cash basis at Café'
                      : 'Available during fasting periods'}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl bg-[var(--accent-purple-soft)]/50 p-4 sm:p-5 border border-[var(--hairline)]">
          <div>
            <h3 className="text-sm font-bold text-[var(--ink-primary)]">
              How to Opt for Soft Food, Packed Breakfast, or Lunch Box Delivery
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              Follow this exact path on UMS (applicable to the first three services only).
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {UMS_OPT_IN_STEPS.map((step, i) => {
              const isSelected = activeStep === i;
              return (
                <React.Fragment key={step}>
                  <button
                    type="button"
                    onClick={() => setActiveStep(i)}
                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors min-h-[40px] ${
                      isSelected
                        ? 'bg-[var(--accent-amoled)] text-[var(--accent-amoled-ink)]'
                        : 'bg-[var(--surface-card)] text-[var(--ink-primary)] hover:bg-[var(--surface-tile)]'
                    }`}
                  >
                    <span className="font-mono-nums opacity-75">{i + 1}.</span>
                    <span>{step}</span>
                  </button>
                  {i < UMS_OPT_IN_STEPS.length - 1 && (
                    <ChevronRight className="w-4 h-4 text-[var(--ink-secondary)] shrink-0" aria-hidden="true" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </section>

      <section className="rounded-[28px] bg-[var(--surface-card)] border border-[var(--hairline)] p-5 sm:p-7 shadow-2xs">
        <h3 className="text-base font-extrabold text-[var(--ink-primary)]">
          Important Notes
        </h3>
        <ul className="mt-3 space-y-2 text-xs sm:text-sm text-[var(--ink-secondary)] list-disc pl-5">
          {MESS_NOTES.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>
    </div>
  );
};
