import { getSupabaseClient } from '../lib/supabase';

export type DepositRecord = {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  provider: string;
  provider_reference: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  reviewed_by: string | null;
  created_at: string;
  reviewed_at: string | null;
};

export type WithdrawalRecord = {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  payout_method: string;
  payout_reference: string | null;
  risk_score: number;
  status: 'pending' | 'approved' | 'rejected' | 'paid' | 'held';
  reviewed_by: string | null;
  created_at: string;
  reviewed_at: string | null;
};

async function readTable<T>(table: string): Promise<T[]> {
  const client = getSupabaseClient();
  const { data, error } = await client.from(table).select('*').order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as T[];
}

export const adminApi = {
  getDeposits() {
    return readTable<DepositRecord>('deposits');
  },

  getWithdrawals() {
    return readTable<WithdrawalRecord>('withdrawals');
  },
};
