import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.110.0';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';

type WalletAction = 'create' | 'credit' | 'debit' | 'freeze';

type WalletCommandBody = {
  action?: WalletAction;
  userId?: string;
  amount?: number;
  reason?: string;
  walletName?: string;
  currency?: string;
};

const allowedActions: WalletAction[] = ['create', 'credit', 'debit', 'freeze'];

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
  const body = (await request.json().catch(() => null)) as WalletCommandBody | null;

  if (!body?.action || !allowedActions.includes(body.action) || !body.userId) {
    return jsonResponse({ error: 'Invalid wallet command' }, 400);
  }

  const amount = Number(body.amount ?? 0);

  if ((body.action === 'credit' || body.action === 'debit' || body.action === 'create') && amount < 0) {
    return jsonResponse({ error: 'Amount must be positive' }, 400);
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

  if (!['finance', 'admin', 'super_admin'].includes(role)) {
    return jsonResponse({ error: 'Forbidden' }, 403);
  }

  const walletName = body.walletName ?? 'Primary wallet';
  const { data: existingWallet, error: walletReadError } = await supabase
    .from('account_balances')
    .select('id, available_balance, pending_balance, currency')
    .eq('user_id', body.userId)
    .eq('wallet_name', walletName)
    .maybeSingle();

  if (walletReadError) {
    return jsonResponse({ error: walletReadError.message }, 500);
  }

  let wallet = existingWallet;

  if (!wallet) {
    const { data: createdWallet, error: createError } = await supabase
      .from('account_balances')
      .insert({
        user_id: body.userId,
        wallet_name: walletName,
        available_balance: body.action === 'create' ? amount : 0,
        currency: body.currency ?? 'USD',
      })
      .select('id, available_balance, pending_balance, currency')
      .single();

    if (createError) {
      return jsonResponse({ error: createError.message }, 500);
    }

    wallet = createdWallet;
  }

  if (!wallet) {
    return jsonResponse({ error: 'Wallet unavailable' }, 500);
  }

  let nextBalance = Number(wallet.available_balance);
  let transactionType: 'credit' | 'debit' | 'adjustment' = 'adjustment';

  if (body.action === 'credit') {
    nextBalance += amount;
    transactionType = 'credit';
  }

  if (body.action === 'debit') {
    if (nextBalance < amount) {
      return jsonResponse({ error: 'Insufficient balance' }, 409);
    }

    nextBalance -= amount;
    transactionType = 'debit';
  }

  if (body.action === 'freeze') {
    transactionType = 'adjustment';
  }

  if (body.action !== 'create' || amount > 0) {
    const { error: updateError } = await supabase
      .from('account_balances')
      .update({ available_balance: nextBalance })
      .eq('id', wallet.id);

    if (updateError) {
      return jsonResponse({ error: updateError.message }, 500);
    }
  }

  const { data: transaction, error: transactionError } = await supabase
    .from('account_transactions')
    .insert({
      user_id: body.userId,
      balance_id: wallet.id,
      transaction_type: transactionType,
      amount: Math.max(amount, 0.01),
      status: 'settled',
      description: body.reason ?? `${body.action} wallet command`,
    })
    .select('id')
    .single();

  if (transactionError) {
    return jsonResponse({ error: transactionError.message }, 500);
  }

  await supabase.from('audit_logs').insert({
    actor_user_id: user.id,
    action: `wallet.${body.action}`,
    entity_type: 'wallet',
    entity_id: wallet.id,
    metadata: {
      user_id: body.userId,
      amount,
      reason: body.reason ?? 'No reason supplied',
    },
  });

  return jsonResponse({
    accepted: true,
    walletId: wallet.id,
    transactionId: transaction.id,
  });
});
