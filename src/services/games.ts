import { getSupabaseClient } from '../lib/supabase';

export type GameRecord = {
  id: string;
  slug: string;
  name: string;
  game_type: 'wingo' | 'k3' | '5d' | 'lottery' | 'other';
  certified_rtp: number;
  house_edge: number;
  round_interval_seconds: number;
  status: 'draft' | 'live' | 'paused' | 'review';
  rules: {
    category?: string;
    description?: string;
    players?: string;
    accent?: string;
  };
};

export type GameResultRecord = {
  id: string;
  game_id: string;
  round_code: string;
  scheduled_at: string;
  status: 'scheduled' | 'closed' | 'published' | 'voided';
  result_hash: string | null;
  fairness_seed_hash: string | null;
};

export async function getGames(): Promise<GameRecord[]> {
  const client = getSupabaseClient();
  const { data, error } = await client.from('games').select('*').order('name');

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as GameRecord[];
}

export async function getPublicGames(): Promise<GameRecord[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('games')
    .select(
      'id, slug, name, game_type, certified_rtp, house_edge, round_interval_seconds, status, rules',
    )
    .eq('status', 'live')
    .order('name');

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as GameRecord[];
}

export async function getGameResults(gameId: string): Promise<GameResultRecord[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('game_results')
    .select('*')
    .eq('game_id', gameId)
    .order('scheduled_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as GameResultRecord[];
}
