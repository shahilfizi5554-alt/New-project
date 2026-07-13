import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  getCurrentUser,
  signIn as signInService,
  signOut as signOutService,
  signUp as signUpService,
  toAuthUser,
  type AuthUser,
  type SignUpResult,
} from '../services/auth';

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    getCurrentUser()
      .then((currentUser) => {
        if (mounted) {
          setUser(currentUser);
        }
      })
      .catch((authError) => {
        if (mounted) {
          setError(authError instanceof Error ? authError.message : 'Unable to load user.');
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    const subscription = supabase?.auth.onAuthStateChange((_event, session) => {
      if (!mounted) {
        return;
      }

      setUser(session?.user ? toAuthUser(session.user) : null);
      setError(null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription?.data.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setError(null);
    const signedInUser = await signInService(email, password);
    setUser(signedInUser);
    return signedInUser;
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, username: string): Promise<SignUpResult> => {
      setError(null);
      const result = await signUpService(email, password, username);
      setUser(result.user);
      return result;
    },
    [],
  );

  const signOut = useCallback(async () => {
    setError(null);
    await signOutService();
    setUser(null);
  }, []);

  return {
    user,
    loading,
    error,
    isAuthenticated: Boolean(user),
    isSupabaseConfigured,
    signIn,
    signUp,
    signOut,
  };
}
