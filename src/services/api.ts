import { getSupabaseClient } from '../lib/supabase';

export type ProfileRecord = {
  id: string;
  username: string | null;
  full_name: string | null;
  bio: string | null;
  avatar_url: string | null;
};

export type UserSettingsRecord = {
  user_id: string;
  theme: 'light' | 'dark';
  language: string;
  email_notifications: boolean;
};

export type AccountBalanceRecord = {
  id: string;
  user_id: string;
  wallet_name: string;
  available_balance: number;
  pending_balance: number;
  currency: string;
};

export type AccountTransactionRecord = {
  id: string;
  user_id: string;
  balance_id: string | null;
  transaction_type: 'credit' | 'debit' | 'adjustment';
  amount: number;
  status: 'pending' | 'settled' | 'review';
  description: string | null;
  created_at: string;
};

function requireSupabase() {
  return getSupabaseClient();
}

export async function getProfile(userId: string): Promise<ProfileRecord | null> {
  const client = requireSupabase();
  const { data, error } = await client.from('profiles').select('*').eq('id', userId).maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function updateProfile(userId: string, updates: Partial<ProfileRecord>) {
  const client = requireSupabase();
  const { error } = await client
    .from('profiles')
    .upsert({ id: userId, ...updates }, { onConflict: 'id' });

  if (error) {
    throw new Error(error.message);
  }
}

export async function getSettings(userId: string): Promise<UserSettingsRecord | null> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('user_settings')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function updateSettings(userId: string, updates: Partial<UserSettingsRecord>) {
  const client = requireSupabase();
  const { error } = await client
    .from('user_settings')
    .upsert({ user_id: userId, ...updates }, { onConflict: 'user_id' });

  if (error) {
    throw new Error(error.message);
  }
}

export async function getBalances(userId: string): Promise<AccountBalanceRecord[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('account_balances')
    .select('*')
    .eq('user_id', userId)
    .order('wallet_name');

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function getTransactions(userId: string): Promise<AccountTransactionRecord[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('account_transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}
