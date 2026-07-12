import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.110.0';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';

type SchedulerActor = {
  id: string | null;
  source: 'admin' | 'scheduler';
};

function roleFromMetadata(metadata: Record<string, unknown> | null | undefined) {
  const role = typeof metadata?.role === 'string' ? metadata.role : 'user';
  return ['operator', 'admin', 'super_admin'].includes(role) ? role : 'user';
}

async function authorizeScheduler(request: Request, supabaseUrl: string, serviceRoleKey: string) {
  const schedulerSecret = Deno.env.get('SCHEDULER_SECRET');
  const requestSecret = request.headers.get('x-scheduler-secret');

  if (schedulerSecret && requestSecret && schedulerSecret === requestSecret) {
    return { id: null, source: 'scheduler' } satisfies SchedulerActor;
  }

  const authHeader = request.headers.get('Authorization') ?? '';
  const callerClient = createClient(supabaseUrl, serviceRoleKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const {
    data: { user },
    error,
  } = await callerClient.auth.getUser();

  if (error || !user) {
    return null;
  }

  return ['operator', 'admin', 'super_admin'].includes(roleFromMetadata(user.app_metadata))
    ? ({ id: user.id, source: 'admin' } satisfies SchedulerActor)
    : null;
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (request.method !== 'GET' && request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Server is not configured' }, 500);
  }

  const actor = await authorizeScheduler(request, supabaseUrl, serviceRoleKey);

  if (!actor) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);
  const { data: games, error: gamesError } = await supabase
    .from('games')
    .select('id, slug, round_interval_seconds')
    .eq('status', 'live');

  if (gamesError) {
    return jsonResponse({ error: gamesError.message }, 500);
  }

  const now = new Date();
  const rows = (games ?? []).map((game) => {
    const scheduledAt = new Date(now.getTime() + game.round_interval_seconds * 1000);

    return {
      game_id: game.id,
      round_code: `${game.slug}-${scheduledAt.toISOString().slice(0, 16).replace(/[-:T]/g, '')}`,
      scheduled_at: scheduledAt.toISOString(),
      status: 'scheduled',
      fairness_seed_hash: crypto.randomUUID(),
    };
  });

  if (rows.length === 0) {
    return jsonResponse({ scheduled: 0 });
  }

  const { error } = await supabase
    .from('game_results')
    .upsert(rows, { onConflict: 'game_id,round_code' });

  if (error) {
    return jsonResponse({ error: error.message }, 500);
  }

  await supabase.from('audit_logs').insert({
    actor_user_id: actor.id,
    action: 'game.schedule_results',
    entity_type: 'game_results',
    metadata: {
      scheduled: rows.length,
      source: actor.source,
    },
  });

  return jsonResponse({ scheduled: rows.length });
});
