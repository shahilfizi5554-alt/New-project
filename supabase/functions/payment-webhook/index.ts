import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.110.0';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';

type PaymentWebhookPayload = {
  type?: 'deposit' | 'withdrawal';
  id?: string;
  status?: string;
  provider_reference?: string;
};

const allowedDepositStatuses = ['pending', 'approved', 'rejected', 'expired'];
const allowedWithdrawalStatuses = ['pending', 'approved', 'rejected', 'paid', 'held'];

function isAllowedStatus(type: PaymentWebhookPayload['type'], status: string) {
  return type === 'deposit'
    ? allowedDepositStatuses.includes(status)
    : allowedWithdrawalStatuses.includes(status);
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const webhookSecret = Deno.env.get('WEBHOOK_SIGNING_SECRET');
  const signature = request.headers.get('x-webhook-signature');

  if (!webhookSecret || signature !== webhookSecret) {
    return jsonResponse({ error: 'Invalid signature' }, 401);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Server is not configured' }, 500);
  }

  const payload = await request.json().catch(() => null) as PaymentWebhookPayload | null;

  if (!payload?.id || !payload.type || !payload.status) {
    return jsonResponse({ error: 'Invalid payload' }, 400);
  }

  if (payload.type !== 'deposit' && payload.type !== 'withdrawal') {
    return jsonResponse({ error: 'Invalid payment type' }, 400);
  }

  if (!isAllowedStatus(payload.type, payload.status)) {
    return jsonResponse({ error: 'Invalid payment status' }, 400);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);
  const table = payload.type === 'deposit' ? 'deposits' : 'withdrawals';
  const referenceColumn = payload.type === 'deposit' ? 'provider_reference' : 'payout_reference';
  const { error } = await supabase
    .from(table)
    .update({
      status: payload.status,
      [referenceColumn]: payload.provider_reference,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', payload.id);

  if (error) {
    return jsonResponse({ error: error.message }, 500);
  }

  const { error: auditError } = await supabase.from('audit_logs').insert({
    action: `payment.webhook.${payload.type}`,
    entity_type: payload.type,
    entity_id: payload.id,
    metadata: {
      status: payload.status,
      provider_reference: payload.provider_reference ?? null,
    },
  });

  if (auditError) {
    return jsonResponse({ error: auditError.message }, 500);
  }

  return jsonResponse({ received: true, status: payload.status });
});
