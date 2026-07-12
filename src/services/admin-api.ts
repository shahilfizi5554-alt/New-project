import { getSupabaseClient } from '../lib/supabase';
import { getAdminApiHealth, runAdminCommand } from './adminApi';
import type { AdminCommand } from './adminApi';
import type { AccountTransactionRecord } from './api';
import {
  createWallet as createWalletCommand,
  creditWallet as creditWalletCommand,
  debitWallet as debitWalletCommand,
  freezeWallet as freezeWalletCommand,
  getWallet as getWalletRecord,
  getWalletTransactions as getWalletTransactionsQuery,
} from './wallet';
import type { WalletMutation, WalletRecord } from './wallet';
import {
  getGameResults as getGameResultsQuery,
  getGames as getGamesQuery,
} from './games';
import type { GameRecord, GameResultRecord } from './games';

const supabase = getSupabaseClient();

export type AdminRole = 'user' | 'admin' | 'super_admin' | 'finance' | 'support' | 'operator';

export type AdminUserRecord = {
  id: string;
  email: string;
  username: string | null;
  fullName: string | null;
  role: AdminRole;
  createdAt: string | null;
  lastSignInAt: string | null;
  balance: number;
  pendingBalance: number;
  currency: string;
};

export type AdminUserListOptions = {
  page?: number;
  perPage?: number;
  role?: AdminRole;
  search?: string;
};

export type CreateAdminUserInput = {
  username: string;
  email: string;
  password: string;
  role?: AdminRole;
  fullName?: string;
  emailConfirm?: boolean;
  reason?: string;
};

export type WalletAdjustmentInput = WalletMutation & {
  type?: 'credit' | 'debit';
  currency?: string;
};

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

export type GiftCodeRecord = {
  id: string;
  code: string;
  amount: number;
  currency: string;
  max_redemptions: number;
  redeemed_count: number;
  expires_at: string | null;
  status: 'active' | 'paused' | 'expired';
  created_by: string | null;
  created_at: string;
};

export type AgentRecord = {
  id: string;
  user_id: string;
  parent_agent_id: string | null;
  agent_code: string;
  commission_rate: number;
  status: 'active' | 'review' | 'suspended';
  created_at: string;
  updated_at: string;
};

export type AuditLogRecord = {
  id: string;
  actor_user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  ip_address: string | null;
  user_agent: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type GameCommandInput = {
  slug?: string;
  name?: string;
  game_type?: GameRecord['game_type'];
  certified_rtp?: number;
  round_interval_seconds?: number;
  status?: GameRecord['status'];
  rules?: Record<string, unknown>;
};

type UserCommandResponse = {
  accepted?: boolean;
  user?: AdminUserRecord;
  users?: AdminUserRecord[];
  page?: number;
  perPage?: number;
  total?: number;
};

type GameCommandResponse = {
  accepted: boolean;
  game: GameRecord;
};

type ScheduledResultsResponse = {
  scheduled: number;
};

function requireFunctionClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add production Supabase environment variables.');
  }

  return supabase;
}

async function invokeFunction<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const client = requireFunctionClient();
  const { data, error } = await client.functions.invoke<T>(name, { body });

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error(`${name} returned an empty response.`);
  }

  return data;
}

async function readTable<T>(table: string, orderColumn = 'created_at', ascending = false): Promise<T[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from(table)
    .select('*')
    .order(orderColumn, { ascending });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as T[];
}

export const adminApi = {
  getHealth: getAdminApiHealth,

  runCommand(command: AdminCommand) {
    return runAdminCommand(command);
  },

  async getUsers(options: AdminUserListOptions = {}) {
    const response = await invokeFunction<UserCommandResponse>('admin-user-command', {
      action: 'list',
      ...options,
    });

    return {
      users: response.users ?? [],
      page: response.page ?? options.page ?? 1,
      perPage: response.perPage ?? options.perPage ?? 50,
      total: response.total ?? response.users?.length ?? 0,
    };
  },

  async createUser(userData: CreateAdminUserInput) {
    const response = await invokeFunction<UserCommandResponse>('admin-user-command', {
      action: 'create',
      reason: userData.reason,
      user: {
        username: userData.username,
        fullName: userData.fullName,
        email: userData.email,
        password: userData.password,
        role: userData.role ?? 'user',
        emailConfirm: userData.emailConfirm ?? true,
      },
    });

    if (!response.user) {
      throw new Error('User command did not return a user.');
    }

    return response.user;
  },

  async setUserRole(userId: string, role: AdminRole, reason = 'Admin role update') {
    const response = await invokeFunction<UserCommandResponse>('admin-user-command', {
      action: 'set_role',
      userId,
      role,
      reason,
    });

    if (!response.user) {
      throw new Error('Role update did not return a user.');
    }

    return response.user;
  },

  getWallet(userId: string): Promise<WalletRecord | null> {
    return getWalletRecord(userId);
  },

  getWalletTransactions(userId: string): Promise<AccountTransactionRecord[]> {
    return getWalletTransactionsQuery(userId);
  },

  createWallet(userId: string, initialBalance = 0, reason = 'Admin wallet creation') {
    return createWalletCommand(userId, initialBalance, reason);
  },

  updateWallet(userId: string, adjustment: WalletAdjustmentInput) {
    const rawAmount = Number(adjustment.amount);

    if (!Number.isFinite(rawAmount) || rawAmount === 0) {
      throw new Error('Wallet adjustment amount must be a non-zero finite number.');
    }

    const type: 'credit' | 'debit' = (adjustment.type ?? (rawAmount < 0 ? 'debit' : 'credit')) as 'credit' | 'debit';

    if (type !== 'credit' && type !== 'debit') {
      throw new Error('Wallet adjustment type must be credit or debit.');
    }

    const nextAdjustment: WalletAdjustmentInput = {
      ...adjustment,
      userId,
      amount: Math.abs(rawAmount),
      type,
      reason: adjustment.reason || 'Admin wallet adjustment',
    };

    return type === 'debit'
      ? debitWalletCommand(nextAdjustment)
      : creditWalletCommand(nextAdjustment);
  },

  creditWallet(adjustment: WalletMutation) {
    return creditWalletCommand(adjustment);
  },

  debitWallet(adjustment: WalletMutation) {
    return debitWalletCommand(adjustment);
  },

  freezeWallet(userId: string, reason = 'Admin wallet freeze') {
    return freezeWalletCommand(userId, reason);
  },

  getGames(): Promise<GameRecord[]> {
    return getGamesQuery();
  },

  async getActiveGame(gameId: string): Promise<GameRecord | null> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('games')
      .select('*')
      .eq('id', gameId)
      .eq('status', 'live')
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    return (data ?? null) as GameRecord | null;
  },

  getGameResults(gameId: string): Promise<GameResultRecord[]> {
    return getGameResultsQuery(gameId);
  },

  async createGame(game: Required<Pick<GameCommandInput, 'slug' | 'name' | 'game_type' | 'certified_rtp' | 'round_interval_seconds'>> & GameCommandInput, reason = 'Admin game creation') {
    const response = await invokeFunction<GameCommandResponse>('game-command', {
      action: 'create',
      game,
      reason,
    });

    return response.game;
  },

  async updateGame(gameId: string, game: GameCommandInput, reason = 'Admin game update') {
    const response = await invokeFunction<GameCommandResponse>('game-command', {
      action: 'update',
      gameId,
      game,
      reason,
    });

    return response.game;
  },

  async setGameStatus(gameId: string, status: GameRecord['status'], reason = 'Admin game status update') {
    const response = await invokeFunction<GameCommandResponse>('game-command', {
      action: 'set_status',
      gameId,
      status,
      reason,
    });

    return response.game;
  },

  async scheduleResults() {
    return invokeFunction<ScheduledResultsResponse>('schedule-results', {
      source: 'admin-api',
    });
  },

  getDeposits(): Promise<DepositRecord[]> {
    return readTable<DepositRecord>('deposits');
  },

  getWithdrawals(): Promise<WithdrawalRecord[]> {
    return readTable<WithdrawalRecord>('withdrawals');
  },

  getGiftCodes(): Promise<GiftCodeRecord[]> {
    return readTable<GiftCodeRecord>('gift_codes');
  },

  getAgents(): Promise<AgentRecord[]> {
    return readTable<AgentRecord>('agents', 'created_at');
  },

  getAuditLogs(): Promise<AuditLogRecord[]> {
    return readTable<AuditLogRecord>('audit_logs');
  },
};

export default adminApi;
