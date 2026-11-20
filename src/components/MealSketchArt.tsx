import React from 'react';
import { MealType } from '../data/messMenu';

interface MealSketchArtProps {
  mealType: MealType;
  active: boolean;
}

/**
 * Minimalist ink-sketch category art for Breakfast, Lunch, Snacks, and Dinner.
 */
export const MealSketchArt: React.FC<MealSketchArtProps> = ({ mealType, active }) => {
  const ink = 'currentColor';
  const accent = 'var(--accent-purple-bright)';
  const tint = 'var(--accent-purple-soft)';

  if (mealType === 'breakfast') {
    return (
      <svg viewBox="0 0 64 56" className="w-11 h-9 text-[var(--ink-primary)]" aria-hidden="true">
        <ellipse
          cx="26"
          cy="32"
          rx="18"
          ry="13"
          fill={active ? tint : 'none'}
          stroke={ink}
          strokeWidth="1.7"
        />
        <ellipse
          cx="26"
          cy="32"
          rx="12"
          ry="8"
          fill={active ? '#DDD6FE' : 'none'}
          stroke={ink}
          strokeWidth="1.2"
          strokeDasharray={active ? undefined : '2.5 2'}
        />
        <rect
          x="22"
          y="29"
          width="7"
          height="6"
          rx="1.5"
          fill={active ? '#FFFFFF' : 'none'}
          stroke={ink}
          strokeWidth="1.2"
        />
        <path
          d="M41 22 H55 L53 38 C52.7 40.5, 43.3 40.5, 43 38 Z"
          fill={active ? accent : 'var(--surface-card)'}
          stroke={ink}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M55 25 C58.5 25, 58.5 32, 54.5 32"
          fill="none"
          stroke={ink}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M45 17 C45 14, 47 14, 47 11 M50 18 C50 15, 52 15, 52 12"
          fill="none"
          stroke={ink}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (mealType === 'lunch') {
    return (
      <svg viewBox="0 0 64 56" className="w-11 h-9 text-[var(--ink-primary)]" aria-hidden="true">
        <circle
          cx="32"
          cy="30"
          r="19"
          fill={active ? 'var(--surface-card)' : 'none'}
          stroke={ink}
          strokeWidth="1.7"
        />
        <circle
          cx="24"
          cy="35"
          r="7.5"
          fill={active ? tint : 'none'}
          stroke={ink}
          strokeWidth="1.3"
        />
        <circle
          cx="26"
          cy="22"
          r="6"
          fill={active ? accent : 'none'}
          stroke={ink}
          strokeWidth="1.3"
        />
        <circle
          cx="39"
          cy="23"
          r="5.5"
          fill={active ? '#C4B5FD' : 'none'}
          stroke={ink}
          strokeWidth="1.3"
        />
        <path
          d="M34 34 A7 7 0 0 1 44 41 L33 43 Z"
          fill={active ? '#DDD6FE' : 'none'}
          stroke={ink}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <ellipse
          cx="26"
          cy="22"
          rx="2.2"
          ry="1.2"
          fill={active ? '#4ADE80' : ink}
        />
      </svg>
    );
  }

  if (mealType === 'snacks') {
    return (
      <svg viewBox="0 0 64 56" className="w-11 h-9 text-[var(--ink-primary)]" aria-hidden="true">
        <path
          d="M14 42 L28 15 L42 42 Z"
          fill={active ? '#C4B5FD' : 'none'}
          stroke={ink}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M21 38 L28 23 L35 38"
          fill="none"
          stroke={ink}
          strokeWidth="1.1"
          opacity="0.7"
        />
        <path
          d="M38 35 H54 C54 41, 50 44, 46 44 C42 44, 38 41, 38 35 Z"
          fill={active ? accent : 'var(--surface-card)'}
          stroke={ink}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <ellipse
          cx="46"
          cy="35"
          rx="8"
          ry="2.5"
          fill={active ? '#A78BFA' : 'var(--surface-card)'}
          stroke={ink}
          strokeWidth="1.3"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 56" className="w-11 h-9 text-[var(--ink-primary)]" aria-hidden="true">
      <path
        d="M16 26 H48 C49 38, 43 45, 32 45 C21 45, 15 38, 16 26 Z"
        fill={active ? accent : 'none'}
        stroke={ink}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <ellipse
        cx="32"
        cy="26"
        rx="16"
        ry="4"
        fill={active ? '#DDD6FE' : 'var(--surface-card)'}
        stroke={ink}
        strokeWidth="1.6"
      />
      <path
        d="M16 28 C12 28, 12 33, 16 33 M48 28 C52 28, 52 33, 48 33"
        fill="none"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M27 17 C27 13.5, 29 13.5, 29 10 M34 18 C34 14.5, 36 14.5, 36 11"
        fill="none"
        stroke={ink}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
};
