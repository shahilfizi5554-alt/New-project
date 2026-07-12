import { corsHeaders, jsonResponse } from '../_shared/cors.ts';

Deno.serve((request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (request.method !== 'GET' && request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const hasServiceRole = Boolean(Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));

  return jsonResponse({
    status: 'ok',
    service: 'admin-edge-health',
    checkedAt: new Date().toISOString(),
    configured: Boolean(supabaseUrl),
    serverSideSecretsPresent: hasServiceRole,
  });
});
