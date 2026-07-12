import { getSupabaseClient, supabase } from '../lib/supabase';
import type { AccountBalanceRecord, AccountTransactionRecord } from './api';

export type WalletRecord = {
  user_id: string;
  balance: number;
  pending_balance: number;
  currency: string;
  is_active: boolean;
  updated_at: string;
};

export type WalletMutation = {
  userId: string;
  amount: number;
  reason: string;
  walletName?: string;
  currency?: string;
};

export async function getWallet(userId: string): Promise<WalletRecord | null> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('account_balances')
    .select('*')
    .eq('user_id', userId)
    .eq('wallet_name', 'Primary wallet')
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  const balance = data as AccountBalanceRecord & { updated_at?: string };

  return {
    user_id: balance.user_id,
    balance: Number(balance.available_balance),
    pending_balance: Number(balance.pending_balance),
    currency: balance.currency,
    is_active: true,
    updated_at: balance.updated_at ?? new Date().toISOString(),
  };
}

export async function getWalletTransactions(userId: string): Promise<AccountTransactionRecord[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('account_transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as AccountTransactionRecord[];
}

async function invokeWalletCommand(action: 'create' | 'credit' | 'debit' | 'freeze', mutation: WalletMutation) {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase.functions.invoke('wallet-command', {
    body: {
      action,
      ...mutation,
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  return data as { accepted: boolean; walletId?: string; transactionId?: string };
}

export async function createWallet(userId: string, initialBalance = 0, reason = 'Admin wallet creation') {
  return invokeWalletCommand('create', {
    userId,
    amount: initialBalance,
    reason,
  });
}

export async function creditWallet(mutation: WalletMutation) {
  return invokeWalletCommand('credit', mutation);
}

export async function debitWallet(mutation: WalletMutation) {
  return invokeWalletCommand('debit', mutation);
}

export async function freezeWallet(userId: string, reason = 'Admin freeze request') {
  return invokeWalletCommand('freeze', {
    userId,
    amount: 0,
    reason,
  });
}
