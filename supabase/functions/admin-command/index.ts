import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.110.0';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';

type AdminCommand =
  | 'enable_maintenance'
  | 'freeze_withdrawals'
  | 'sync_game_catalog'
  | 'rotate_webhook_secret';

const allowedCommands: AdminCommand[] = [
  'enable_maintenance',
  'freeze_withdrawals',
  'sync_game_catalog',
  'rotate_webhook_secret',
];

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
  const commandBody = (await request.json().catch(() => null)) as {
    command?: AdminCommand;
    reason?: string;
  } | null;

  if (!commandBody?.command || !allowedCommands.includes(commandBody.command)) {
    return jsonResponse({ error: 'Invalid command' }, 400);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const role = user.app_metadata?.role;

  if (role !== 'admin' && role !== 'super_admin') {
    return jsonResponse({ error: 'Forbidden' }, 403);
  }

  const { data, error } = await supabase
    .from('audit_logs')
    .insert({
      actor_user_id: user.id,
      action: commandBody.command,
      entity_type: 'admin_command',
      metadata: {
        reason: commandBody.reason ?? 'No reason supplied',
      },
    })
    .select('id')
    .single();

  if (error) {
    return jsonResponse({ error: error.message }, 500);
  }

  return jsonResponse({
    accepted: true,
    command: commandBody.command,
    commandId: data.id,
  });
});
