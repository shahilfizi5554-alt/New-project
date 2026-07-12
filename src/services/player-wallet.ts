import { getSupabaseClient } from '../lib/supabase';
import type { AccountBalanceRecord, AccountTransactionRecord } from './api';
import type { PaymentMode } from './website-management';

export type PlayerDepositGateway = {
  id: number;
  name: string;
  systemName: string;
  minPrice: number;
  maxPrice: number;
  scopeAmounts: number[];
  sendUrl: string;
  bonus: number;
  currency: string;
};

export type DepositRequestRecord = {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  provider: string;
  provider_reference: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  created_at: string;
};

export type WithdrawalRequestRecord = {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  payout_method: string;
  payout_reference: string | null;
  risk_score: number;
  status: 'pending' | 'approved' | 'rejected' | 'paid' | 'held';
  created_at: string;
};

export type PlayerWalletData = {
  balances: AccountBalanceRecord[];
  transactions: AccountTransactionRecord[];
  deposits: DepositRequestRecord[];
  withdrawals: WithdrawalRequestRecord[];
};

export type CreateDepositRequestInput = {
  userId: string;
  amount: number;
  gateway: PlayerDepositGateway;
  reference: string;
};

export type CreateWithdrawalRequestInput = {
  userId: string;
  amount: number;
  currency: string;
  payoutMethod: string;
  payoutReference: string;
};

export const fallbackDepositGateways: PlayerDepositGateway[] = [
  {
    id: 1,
    name: 'UPI-INR',
    systemName: 'IND01',
    minPrice: 100,
    maxPrice: 200000,
    scopeAmounts: [100, 200, 500, 1000, 2000],
    sendUrl: '/pay/inr-deposit',
    bonus: 0,
    currency: 'INR',
  },
  {
    id: 3,
    name: 'USDT-TRC20',
    systemName: 'USDT01',
    minPrice: 10,
    maxPrice: 100000,
    scopeAmounts: [10, 25, 50, 100],
    sendUrl: '/pay/usdt',
    bonus: 2,
    currency: 'USDT',
  },
];

export const fallbackWithdrawalGateways: PlayerDepositGateway[] = [
  {
    id: 4,
    name: 'Bank transfer',
    systemName: 'BANK01',
    minPrice: 500,
    maxPrice: 100000,
    scopeAmounts: [500, 1000, 5000, 10000],
    sendUrl: '/withdraw/bank',
    bonus: 0,
    currency: 'INR',
  },
  {
    id: 5,
    name: 'USDT payout',
    systemName: 'USDT-WD',
    minPrice: 10,
    maxPrice: 100000,
    scopeAmounts: [10, 25, 50, 100],
    sendUrl: '/withdraw/usdt',
    bonus: 0,
    currency: 'USDT',
  },
];

export async function getPlayerWalletData(userId: string): Promise<PlayerWalletData> {
  const client = getSupabaseClient();
  const [balancesResult, transactionsResult, depositsResult, withdrawalsResult] = await Promise.all([
    client
      .from('account_balances')
      .select('id, user_id, wallet_name, available_balance, pending_balance, currency')
      .eq('user_id', userId)
      .order('wallet_name'),
    client
      .from('account_transactions')
      .select('id, user_id, balance_id, transaction_type, amount, status, description, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20),
    client
      .from('deposits')
      .select('id, user_id, amount, currency, provider, provider_reference, status, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20),
    client
      .from('withdrawals')
      .select('id, user_id, amount, currency, payout_method, payout_reference, risk_score, status, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  const firstError =
    balancesResult.error ?? transactionsResult.error ?? depositsResult.error ?? withdrawalsResult.error;

  if (firstError) {
    if (canUseLocalWalletFallback(firstError.message)) {
      return getLocalWalletData(userId);
    }

    throw new Error(firstError.message);
  }

  const localData = getLocalWalletData(userId);

  return {
    balances: (balancesResult.data ?? []) as AccountBalanceRecord[],
    transactions: (transactionsResult.data ?? []) as AccountTransactionRecord[],
    deposits: [
      ...localData.deposits,
      ...((depositsResult.data ?? []) as DepositRequestRecord[]),
    ].sort(byCreatedAtDesc),
    withdrawals: [
      ...localData.withdrawals,
      ...((withdrawalsResult.data ?? []) as WithdrawalRequestRecord[]),
    ].sort(byCreatedAtDesc),
  };
}

export async function getDepositGateways(): Promise<PlayerDepositGateway[]> {
  return getPaymentGateways('deposit');
}

export async function getWithdrawalGateways(): Promise<PlayerDepositGateway[]> {
  return getPaymentGateways('withdrawal');
}

async function getPaymentGateways(mode: PaymentMode): Promise<PlayerDepositGateway[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('payment_gateways')
    .select('gateway_id, name, system_name, min_price, max_price, scope, send_url, bonus')
    .eq('mode', mode)
    .order('gateway_id');

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => ({
    id: row.gateway_id,
    name: row.name,
    systemName: row.system_name,
    minPrice: Number(row.min_price),
    maxPrice: Number(row.max_price),
    scopeAmounts: parseScopeAmounts(row.scope),
    sendUrl: row.send_url,
    bonus: Number(row.bonus),
    currency: inferGatewayCurrency(row.name, row.system_name),
  }));
}

export async function createDepositRequest(input: CreateDepositRequestInput): Promise<DepositRequestRecord> {
  if (input.amount < input.gateway.minPrice || input.amount > input.gateway.maxPrice) {
    throw new Error(
      `Amount must be between ${input.gateway.currency} ${input.gateway.minPrice} and ${input.gateway.maxPrice}.`,
    );
  }

  const client = getSupabaseClient();
  const { data, error } = await client
    .from('deposits')
    .insert({
      user_id: input.userId,
      amount: input.amount,
      currency: input.gateway.currency,
      provider: input.gateway.systemName,
      provider_reference: input.reference.trim() || null,
      status: 'pending',
    })
    .select('id, user_id, amount, currency, provider, provider_reference, status, created_at')
    .single();

  if (error) {
    if (canUseLocalWalletFallback(error.message)) {
      return createLocalDepositRequest(input);
    }

    throw new Error(error.message);
  }

  return data as DepositRequestRecord;
}

export async function createWithdrawalRequest(
  input: CreateWithdrawalRequestInput,
): Promise<WithdrawalRequestRecord> {
  if (input.amount <= 0) {
    throw new Error('Withdrawal amount must be greater than zero.');
  }

  const client = getSupabaseClient();
  const { data, error } = await client
    .from('withdrawals')
    .insert({
      user_id: input.userId,
      amount: input.amount,
      currency: input.currency,
      payout_method: input.payoutMethod,
      payout_reference: input.payoutReference.trim() || null,
      status: 'pending',
    })
    .select('id, user_id, amount, currency, payout_method, payout_reference, risk_score, status, created_at')
    .single();

  if (error) {
    if (canUseLocalWalletFallback(error.message)) {
      return createLocalWithdrawalRequest(input);
    }

    throw new Error(error.message);
  }

  return data as WithdrawalRequestRecord;
}

function getLocalWalletData(userId: string): PlayerWalletData {
  const stored = readLocalRequests(userId);

  return {
    balances: [],
    transactions: [],
    deposits: stored.deposits.sort(byCreatedAtDesc),
    withdrawals: stored.withdrawals.sort(byCreatedAtDesc),
  };
}

function createLocalDepositRequest(input: CreateDepositRequestInput): DepositRequestRecord {
  const request: DepositRequestRecord = {
    id: `local-deposit-${Date.now()}`,
    user_id: input.userId,
    amount: input.amount,
    currency: input.gateway.currency,
    provider: input.gateway.systemName,
    provider_reference: input.reference.trim() || null,
    status: 'pending',
    created_at: new Date().toISOString(),
  };
  const stored = readLocalRequests(input.userId);
  writeLocalRequests(input.userId, {
    ...stored,
    deposits: [request, ...stored.deposits],
  });

  return request;
}

function createLocalWithdrawalRequest(input: CreateWithdrawalRequestInput): WithdrawalRequestRecord {
  const request: WithdrawalRequestRecord = {
    id: `local-withdrawal-${Date.now()}`,
    user_id: input.userId,
    amount: input.amount,
    currency: input.currency,
    payout_method: input.payoutMethod,
    payout_reference: input.payoutReference.trim() || null,
    risk_score: 0,
    status: 'pending',
    created_at: new Date().toISOString(),
  };
  const stored = readLocalRequests(input.userId);
  writeLocalRequests(input.userId, {
    ...stored,
    withdrawals: [request, ...stored.withdrawals],
  });

  return request;
}

function readLocalRequests(userId: string) {
  if (typeof window === 'undefined') {
    return { deposits: [] as DepositRequestRecord[], withdrawals: [] as WithdrawalRequestRecord[] };
  }

  try {
    const raw = window.localStorage.getItem(localWalletKey(userId));
    if (!raw) {
      return { deposits: [] as DepositRequestRecord[], withdrawals: [] as WithdrawalRequestRecord[] };
    }

    const parsed = JSON.parse(raw) as Partial<{
      deposits: DepositRequestRecord[];
      withdrawals: WithdrawalRequestRecord[];
    }>;

    return {
      deposits: Array.isArray(parsed.deposits) ? parsed.deposits : [],
      withdrawals: Array.isArray(parsed.withdrawals) ? parsed.withdrawals : [],
    };
  } catch {
    return { deposits: [] as DepositRequestRecord[], withdrawals: [] as WithdrawalRequestRecord[] };
  }
}

function writeLocalRequests(
  userId: string,
  value: { deposits: DepositRequestRecord[]; withdrawals: WithdrawalRequestRecord[] },
) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(localWalletKey(userId), JSON.stringify(value));
}

function localWalletKey(userId: string) {
  return `myapp_player_wallet_requests_${userId}`;
}

function canUseLocalWalletFallback(message: string) {
  const normalized = message.toLowerCase();

  return (
    normalized.includes('schema cache') ||
    normalized.includes('could not find the table') ||
    normalized.includes('permission denied') ||
    normalized.includes('row-level security') ||
    normalized.includes('rls')
  );
}

function byCreatedAtDesc<T extends { created_at: string }>(left: T, right: T) {
  return new Date(right.created_at).getTime() - new Date(left.created_at).getTime();
}

function parseScopeAmounts(value: string | null): number[] {
  if (!value) {
    return [];
  }

  return value
    .split('|')
    .map((entry) => Number(entry.trim()))
    .filter((entry) => Number.isFinite(entry) && entry > 0);
}

function inferGatewayCurrency(name: string, systemName: string) {
  const source = `${name} ${systemName}`.toUpperCase();

  if (source.includes('USDT')) return 'USDT';
  if (source.includes('INR') || source.includes('UPI') || source.includes('IND')) return 'INR';

  return 'USD';
}
