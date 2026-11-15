import { useCallback, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabase, isSupabaseConfigured } from '../lib/supabase';

export type UserRole = 'student' | 'vendor' | 'admin';

function getOAuthRedirectUrl(): string {
  return Capacitor.isNativePlatform()
    ? 'com.messmate.app://login-callback'
    : window.location.origin;
}

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>('student');
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;
    let unsubscribeAuth: (() => void) | undefined;

    const initAuth = async () => {
      const client = await getSupabase();
      if (!client || !mounted) {
        if (mounted) setLoading(false);
        return;
      }

      const { data } = await client.auth.getSession();
      if (!mounted) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);

      const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
        if (!mounted) return;
        setSession(nextSession);
        setUser(nextSession?.user ?? null);
        setLoading(false);
      });
      unsubscribeAuth = () => listener.subscription.unsubscribe();
    };

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId: number | undefined;
    let timerId: number | undefined;

    if (typeof w.requestIdleCallback === 'function') {
      idleId = w.requestIdleCallback(() => {
        initAuth().catch(() => {
          if (mounted) setLoading(false);
        });
      }, { timeout: 800 });
    } else {
      timerId = window.setTimeout(() => {
        initAuth().catch(() => {
          if (mounted) setLoading(false);
        });
      }, 300);
    }

    // Handle Android deep-link callback from Google/Apple OAuth
    const urlListener = Capacitor.isNativePlatform()
      ? CapApp.addListener('appUrlOpen', async ({ url }) => {
          if (!url.startsWith('com.messmate.app://login-callback')) return;
          const client = await getSupabase();
          if (!client) return;
          const parsed = new URL(url);
          const code = parsed.searchParams.get('code');
          if (code) {
            await client.auth.exchangeCodeForSession(code);
          } else if (url.includes('#')) {
            const hashParams = new URLSearchParams(url.split('#')[1]);
            const access_token = hashParams.get('access_token');
            const refresh_token = hashParams.get('refresh_token');
            if (access_token && refresh_token) {
              await client.auth.setSession({ access_token, refresh_token });
            }
          }
        })
      : null;

    return () => {
      mounted = false;
      if (idleId !== undefined) w.cancelIdleCallback?.(idleId);
      if (timerId !== undefined) window.clearTimeout(timerId);
      unsubscribeAuth?.();
      urlListener?.then((h) => h.remove()).catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !user) {
      setRole('student');
      return;
    }
    let active = true;
    getSupabase().then((client) => {
      if (!client || !active) return;
      client
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle()
        .then(({ data }) => {
          if (!active) return;
          if (data?.role === 'vendor' || data?.role === 'admin') {
            setRole(data.role);
          } else {
            setRole('student');
          }
        });
    });
    return () => {
      active = false;
    };
  }, [user]);

  const signInWithGoogle = useCallback(async () => {
    const client = await getSupabase();
    if (!client) return { error: new Error('Supabase not configured') };
    return client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: getOAuthRedirectUrl() },
    });
  }, []);

  const signInWithApple = useCallback(async () => {
    const client = await getSupabase();
    if (!client) return { error: new Error('Supabase not configured') };
    return client.auth.signInWithOAuth({
      provider: 'apple',
      options: { redirectTo: getOAuthRedirectUrl() },
    });
  }, []);

  const signInWithMagicLink = useCallback(async (email: string) => {
    const client = await getSupabase();
    if (!client) return { error: new Error('Supabase not configured') };
    return client.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: getOAuthRedirectUrl() },
    });
  }, []);

  const signOut = useCallback(async () => {
    const client = await getSupabase();
    if (!client) return;
    await client.auth.signOut();
  }, []);

  return {
    isConfigured: isSupabaseConfigured,
    session,
    user,
    role,
    loading,
    signInWithGoogle,
    signInWithApple,
    signInWithMagicLink,
    signOut,
  };
}
