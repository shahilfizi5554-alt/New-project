import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.110.0';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';

type AdminRole = 'user' | 'admin' | 'super_admin' | 'finance' | 'support' | 'operator';
type GameAction = 'create' | 'update' | 'set_status';
type GameStatus = 'draft' | 'live' | 'paused' | 'review';
type GameType = 'wingo' | 'k3' | '5d' | 'lottery' | 'other';

type GamePayload = {
  slug?: string;
  name?: string;
  game_type?: GameType;
  certified_rtp?: number;
  round_interval_seconds?: number;
  status?: GameStatus;
  rules?: Record<string, unknown>;
};

type GameCommandBody = {
  action?: GameAction;
  gameId?: string;
  game?: GamePayload;
  status?: GameStatus;
  reason?: string;
};

const gameTypes: GameType[] = ['wingo', 'k3', '5d', 'lottery', 'other'];
const statuses: GameStatus[] = ['draft', 'live', 'paused', 'review'];

function roleFromMetadata(metadata: Record<string, unknown> | null | undefined): AdminRole {
  const role = typeof metadata?.role === 'string' ? metadata.role : 'user';
  return ['admin', 'super_admin', 'finance', 'support', 'operator'].includes(role)
    ? (role as AdminRole)
    : 'user';
}

function canManageGames(role: AdminRole) {
  return role === 'operator' || role === 'admin' || role === 'super_admin';
}

function validateGamePayload(payload: GamePayload, partial = false) {
  const errors: string[] = [];

  if (!partial || payload.slug !== undefined) {
    if (!payload.slug || !/^[a-z0-9-]+$/.test(payload.slug)) {
      errors.push('slug must use lowercase letters, numbers, and hyphens');
    }
  }

  if (!partial || payload.name !== undefined) {
    if (!payload.name?.trim()) {
      errors.push('name is required');
    }
  }

  if (!partial || payload.game_type !== undefined) {
    if (!payload.game_type || !gameTypes.includes(payload.game_type)) {
      errors.push('game_type is invalid');
    }
  }

  if (!partial || payload.certified_rtp !== undefined) {
    const rtp = Number(payload.certified_rtp);
    if (!Number.isFinite(rtp) || rtp <= 0 || rtp >= 100) {
      errors.push('certified_rtp must be greater than 0 and less than 100');
    }
  }

  if (!partial || payload.round_interval_seconds !== undefined) {
    const interval = Number(payload.round_interval_seconds);
    if (!Number.isInteger(interval) || interval <= 0) {
      errors.push('round_interval_seconds must be a positive integer');
    }
  }

  if (payload.status !== undefined && !statuses.includes(payload.status)) {
    errors.push('status is invalid');
  }

  return errors;
}

function allowedGameFields(payload: GamePayload) {
  const allowed: GamePayload = {};

  if (payload.slug !== undefined) {
    allowed.slug = payload.slug;
  }

  if (payload.name !== undefined) {
    allowed.name = payload.name;
  }

  if (payload.game_type !== undefined) {
    allowed.game_type = payload.game_type;
  }

  if (payload.certified_rtp !== undefined) {
    allowed.certified_rtp = payload.certified_rtp;
  }

  if (payload.round_interval_seconds !== undefined) {
    allowed.round_interval_seconds = payload.round_interval_seconds;
  }

  if (payload.status !== undefined) {
    allowed.status = payload.status;
  }

  if (payload.rules !== undefined) {
    allowed.rules = payload.rules;
  }

  return allowed;
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Server is not configured' }, 500);
  }

  const authHeader = request.headers.get('Authorization') ?? '';
  const callerClient = createClient(supabaseUrl, serviceRoleKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const {
    data: { user },
    error: userError,
  } = await callerClient.auth.getUser();

  if (userError || !user) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const role = roleFromMetadata(user.app_metadata);

  if (!canManageGames(role)) {
    return jsonResponse({ error: 'Forbidden' }, 403);
  }

  const body = (await request.json().catch(() => null)) as GameCommandBody | null;

  if (!body?.action) {
    return jsonResponse({ error: 'Invalid game command' }, 400);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  if (body.action === 'create') {
    const payload = body.game ?? {};
    const errors = validateGamePayload(payload);

    if (errors.length > 0) {
      return jsonResponse({ error: errors.join(', ') }, 400);
    }

    const { data, error } = await adminClient
      .from('games')
      .insert({
        slug: payload.slug,
        name: payload.name,
        game_type: payload.game_type,
        certified_rtp: payload.certified_rtp,
        round_interval_seconds: payload.round_interval_seconds,
        status: payload.status ?? 'draft',
        rules: payload.rules ?? {},
      })
      .select('*')
      .single();

    if (error) {
      return jsonResponse({ error: error.message }, 500);
    }

    await adminClient.from('audit_logs').insert({
      actor_user_id: user.id,
      action: 'game.create',
      entity_type: 'game',
      entity_id: data.id,
      metadata: {
        reason: body.reason ?? 'Admin game creation',
        slug: payload.slug,
      },
    });

    return jsonResponse({ accepted: true, game: data });
  }

  if (body.action === 'update') {
    if (!body.gameId || !body.game) {
      return jsonResponse({ error: 'gameId and game payload are required' }, 400);
    }

    const payload = allowedGameFields(body.game);
    const errors = validateGamePayload(payload, true);

    if (errors.length > 0) {
      return jsonResponse({ error: errors.join(', ') }, 400);
    }

    const { data, error } = await adminClient
      .from('games')
      .update(payload)
      .eq('id', body.gameId)
      .select('*')
      .single();

    if (error) {
      return jsonResponse({ error: error.message }, 500);
    }

    await adminClient.from('audit_logs').insert({
      actor_user_id: user.id,
      action: 'game.update',
      entity_type: 'game',
      entity_id: body.gameId,
      metadata: {
        reason: body.reason ?? 'Admin game update',
        updated_fields: Object.keys(payload),
      },
    });

    return jsonResponse({ accepted: true, game: data });
  }

  if (body.action === 'set_status') {
    if (!body.gameId || !body.status || !statuses.includes(body.status)) {
      return jsonResponse({ error: 'Valid gameId and status are required' }, 400);
    }

    const { data, error } = await adminClient
      .from('games')
      .update({ status: body.status })
      .eq('id', body.gameId)
      .select('*')
      .single();

    if (error) {
      return jsonResponse({ error: error.message }, 500);
    }

    await adminClient.from('audit_logs').insert({
      actor_user_id: user.id,
      action: 'game.set_status',
      entity_type: 'game',
      entity_id: body.gameId,
      metadata: {
        status: body.status,
        reason: body.reason ?? 'Admin game status update',
      },
    });

    return jsonResponse({ accepted: true, game: data });
  }

  return jsonResponse({ error: 'Unsupported game command' }, 400);
});
