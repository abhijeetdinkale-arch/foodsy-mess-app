import { useCallback, useEffect, useState } from 'react';
import { UserProfile } from '../components/ProfileSetupModal';

export type ThemeMode = 'clean' | 'amoled';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage write failure in private/restricted webviews
  }
}

export function useMessState() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() =>
    readJson<UserProfile | null>('messmate_user_profile', null)
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    readJson<string[]>('messmate_favorites', [])
  );
  const [likedShopIds, setLikedShopIds] = useState<string[]>(() =>
    readJson<string[]>('foodsy_liked_shops', [])
  );
  const [flipWeekParity, setFlipWeekParity] = useState<boolean>(() => {
    try {
      return localStorage.getItem('messmate_flip_week') === 'true';
    } catch {
      return false;
    }
  });
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('foodsy_theme_mode');
      return saved === 'amoled' ? 'amoled' : 'clean';
    } catch {
      return 'clean';
    }
  });

  useEffect(() => {
    writeJson('messmate_favorites', favorites);
  }, [favorites]);

  useEffect(() => {
    writeJson('foodsy_liked_shops', likedShopIds);
  }, [likedShopIds]);

  useEffect(() => {
    try {
      localStorage.setItem('messmate_flip_week', String(flipWeekParity));
    } catch {
      // Ignore
    }
  }, [flipWeekParity]);

  useEffect(() => {
    if (themeMode === 'amoled') {
      document.documentElement.setAttribute('data-theme', 'amoled');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem('foodsy_theme_mode', themeMode);
    } catch {
      // Ignore
    }
  }, [themeMode]);

  const saveProfile = useCallback((profile: UserProfile) => {
    setUserProfile(profile);
    writeJson('messmate_user_profile', profile);
  }, []);

  const toggleFavorite = useCallback((dishName: string) => {
    setFavorites((prev) =>
      prev.includes(dishName)
        ? prev.filter((name) => name !== dishName)
        : [...prev, dishName]
    );
  }, []);

  const toggleLikedShop = useCallback((shopId: string) => {
    setLikedShopIds((prev) =>
      prev.includes(shopId) ? prev.filter((id) => id !== shopId) : [...prev, shopId]
    );
  }, []);

  const toggleThemeMode = useCallback(() => {
    setThemeMode((prev) => (prev === 'clean' ? 'amoled' : 'clean'));
  }, []);

  return {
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
  };
}
