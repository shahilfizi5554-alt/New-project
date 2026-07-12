import { supabase } from '../lib/supabase';

type RealtimeHandler<T> = (payload: T) => void;

export function subscribeToTable<T>(
  table: 'notifications' | 'bets' | 'game_results' | 'deposits' | 'withdrawals',
  handler: RealtimeHandler<T>,
) {
  if (!supabase) {
    return () => undefined;
  }

  const client = supabase;
  const channel = client
    .channel(`public:${table}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table,
      },
      (payload) => handler(payload as T),
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}
