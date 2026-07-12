import type { User } from '@supabase/supabase-js';
import { getSupabaseClient, supabase } from '../lib/supabase';

const LEGACY_DEMO_USER_KEY = 'myapp_demo_user';

export type AuthUser = {
  id: string;
  email: string;
  username?: string;
  role: AppRole;
};

export type AppRole = 'user' | 'admin' | 'super_admin' | 'finance' | 'support' | 'operator';

export type SignUpResult = {
  user: AuthUser | null;
  needsEmailConfirmation: boolean;
};

const appRoles: AppRole[] = ['user', 'admin', 'super_admin', 'finance', 'support', 'operator'];
const adminRoles: AppRole[] = ['admin', 'super_admin', 'finance', 'support', 'operator'];

function clearLegacyDemoUser() {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(LEGACY_DEMO_USER_KEY);
}

export function toAuthUser(user: User, fallbackUsername?: string): AuthUser {
  const metadataUsername = user.user_metadata?.username;

  return {
    id: user.id,
    email: user.email ?? '',
    role: normalizeRole(user.app_metadata?.role),
    username:
      typeof metadataUsername === 'string'
        ? metadataUsername
        : fallbackUsername || user.email?.split('@')[0],
  };
}

export function isAdminRole(role?: AppRole | null) {
  return Boolean(role && adminRoles.includes(role));
}

function normalizeRole(value: unknown): AppRole {
  if (typeof value === 'string' && appRoles.includes(value as AppRole)) {
    return value as AppRole;
  }

  return 'user';
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  clearLegacyDemoUser();

  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    return null;
  }

  return toAuthUser(data.user);
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  const client = getSupabaseClient();

  const { data, error } = await client.auth.signInWithPassword({ email, password });

  if (error) {
    throw new Error(error.message);
  }

  if (!data.user) {
    throw new Error('Sign in did not return a user.');
  }

  return toAuthUser(data.user, email.split('@')[0]);
}

export async function signUp(
  email: string,
  password: string,
  username: string,
): Promise<SignUpResult> {
  const client = getSupabaseClient();
  const emailRedirectTo =
    typeof window === 'undefined' ? undefined : `${window.location.origin}/login`;

  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo,
      data: { username },
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  return {
    user: data.session?.user ? toAuthUser(data.session.user, username) : null,
    needsEmailConfirmation: !data.session,
  };
}

export async function signOut() {
  if (supabase) {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw new Error(error.message);
    }
  }
  clearLegacyDemoUser();
}
