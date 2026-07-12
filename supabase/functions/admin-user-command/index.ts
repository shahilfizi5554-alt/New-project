import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.110.0';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';

type AdminRole = 'user' | 'admin' | 'super_admin' | 'finance' | 'support' | 'operator';
type MembershipRole = Exclude<AdminRole, 'user'>;
type UserAction = 'list' | 'create' | 'set_role';

type UserCommandBody = {
  action?: UserAction;
  page?: number;
  perPage?: number;
  search?: string;
  role?: AdminRole;
  reason?: string;
  userId?: string;
  user?: {
    username?: string;
    fullName?: string;
    email?: string;
    password?: string;
    role?: AdminRole;
    emailConfirm?: boolean;
  };
};

const allowedRoles: AdminRole[] = ['user', 'admin', 'super_admin', 'finance', 'support', 'operator'];
const membershipRoles: MembershipRole[] = ['admin', 'super_admin', 'finance', 'support', 'operator'];

function clamp(value: unknown, fallback: number, min: number, max: number) {
  const numberValue = Number(value);

  if (!Number.isFinite(numberValue)) {
    return fallback;
  }

  return Math.min(Math.max(Math.trunc(numberValue), min), max);
}

function roleFromMetadata(metadata: Record<string, unknown> | null | undefined): AdminRole {
  const role = typeof metadata?.role === 'string' ? metadata.role : 'user';
  return allowedRoles.includes(role as AdminRole) ? (role as AdminRole) : 'user';
}

function canManageUsers(role: AdminRole) {
  return role === 'admin' || role === 'super_admin';
}

function canAssignRole(callerRole: AdminRole, targetRole: AdminRole) {
  if (callerRole === 'super_admin') {
    return true;
  }

  return targetRole === 'user' || targetRole === 'support' || targetRole === 'operator';
}

async function getCallerRole(request: Request, supabaseUrl: string, serviceRoleKey: string) {
  const authHeader = request.headers.get('Authorization') ?? '';
  const callerClient = createClient(supabaseUrl, serviceRoleKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const {
    data: { user },
    error,
  } = await callerClient.auth.getUser();

  if (error || !user) {
    return { error: 'Unauthorized' as const };
  }

  return {
    user,
    role: roleFromMetadata(user.app_metadata),
  };
}

function normalizeUser(user: {
  id: string;
  email?: string;
  created_at?: string;
  last_sign_in_at?: string;
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
}, profile?: Record<string, unknown>, membership?: Record<string, unknown>, balance?: Record<string, unknown>) {
  const appRole = roleFromMetadata(user.app_metadata);
  const membershipRole =
    typeof membership?.role === 'string' && allowedRoles.includes(membership.role as AdminRole)
      ? (membership.role as AdminRole)
      : null;
  const role = membershipRole ?? appRole;

  return {
    id: user.id,
    email: user.email ?? '',
    username:
      typeof profile?.username === 'string'
        ? profile.username
        : typeof user.user_metadata?.username === 'string'
          ? user.user_metadata.username
          : null,
    fullName:
      typeof profile?.full_name === 'string'
        ? profile.full_name
        : typeof user.user_metadata?.full_name === 'string'
          ? user.user_metadata.full_name
          : null,
    role,
    createdAt: user.created_at ?? null,
    lastSignInAt: user.last_sign_in_at ?? null,
    balance: Number(balance?.available_balance ?? 0),
    pendingBalance: Number(balance?.pending_balance ?? 0),
    currency: typeof balance?.currency === 'string' ? balance.currency : 'USD',
  };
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

  const body = (await request.json().catch(() => null)) as UserCommandBody | null;

  if (!body?.action) {
    return jsonResponse({ error: 'Invalid user command' }, 400);
  }

  const caller = await getCallerRole(request, supabaseUrl, serviceRoleKey);

  if ('error' in caller) {
    return jsonResponse({ error: caller.error }, 401);
  }

  if (!['support', 'admin', 'super_admin'].includes(caller.role)) {
    return jsonResponse({ error: 'Forbidden' }, 403);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  if (body.action === 'list') {
    const page = clamp(body.page, 1, 1, 1000);
    const perPage = clamp(body.perPage, 50, 1, 100);
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage });

    if (error) {
      return jsonResponse({ error: error.message }, 500);
    }

    const users = data.users ?? [];
    const userIds = users.map((user) => user.id);

    if (userIds.length === 0) {
      return jsonResponse({ users: [], page, perPage, total: 0 });
    }

    const [{ data: profiles }, { data: memberships }, { data: balances }] = await Promise.all([
      adminClient.from('profiles').select('id, username, full_name').in('id', userIds),
      adminClient.from('admin_memberships').select('user_id, role').in('user_id', userIds),
      adminClient
        .from('account_balances')
        .select('user_id, available_balance, pending_balance, currency')
        .eq('wallet_name', 'Primary wallet')
        .in('user_id', userIds),
    ]);

    const profilesById = new Map((profiles ?? []).map((profile) => [profile.id, profile]));
    const membershipsByUser = new Map((memberships ?? []).map((membership) => [membership.user_id, membership]));
    const balancesByUser = new Map((balances ?? []).map((balance) => [balance.user_id, balance]));
    const search = body.search?.trim().toLowerCase();
    const roleFilter = body.role;

    const normalizedUsers = users
      .map((user) =>
        normalizeUser(
          user,
          profilesById.get(user.id),
          membershipsByUser.get(user.id),
          balancesByUser.get(user.id),
        ),
      )
      .filter((user) => !roleFilter || user.role === roleFilter)
      .filter((user) => {
        if (!search) {
          return true;
        }

        return `${user.email} ${user.username ?? ''} ${user.fullName ?? ''} ${user.role}`
          .toLowerCase()
          .includes(search);
      });

    return jsonResponse({
      users: normalizedUsers,
      page,
      perPage,
      total: normalizedUsers.length,
    });
  }

  if (!canManageUsers(caller.role)) {
    return jsonResponse({ error: 'Forbidden' }, 403);
  }

  if (body.action === 'create') {
    const email = body.user?.email?.trim().toLowerCase();
    const password = body.user?.password;
    const username = body.user?.username?.trim();
    const targetRole = body.user?.role ?? 'user';

    if (!email || !password || !username || !allowedRoles.includes(targetRole)) {
      return jsonResponse({ error: 'Invalid user payload' }, 400);
    }

    if (!canAssignRole(caller.role, targetRole)) {
      return jsonResponse({ error: 'Role assignment is not allowed' }, 403);
    }

    const { data, error } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: body.user?.emailConfirm ?? true,
      user_metadata: {
        username,
        full_name: body.user?.fullName ?? null,
      },
      app_metadata: {
        role: targetRole,
      },
    });

    if (error || !data.user) {
      return jsonResponse({ error: error?.message ?? 'User creation failed' }, 500);
    }

    const { error: profileError } = await adminClient.from('profiles').upsert({
      id: data.user.id,
      username,
      full_name: body.user?.fullName ?? null,
    });

    if (profileError) {
      return jsonResponse({ error: profileError.message }, 500);
    }

    if (membershipRoles.includes(targetRole as MembershipRole)) {
      const { error: membershipError } = await adminClient.from('admin_memberships').upsert({
        user_id: data.user.id,
        role: targetRole,
        mfa_required: true,
      });

      if (membershipError) {
        return jsonResponse({ error: membershipError.message }, 500);
      }
    }

    const { error: walletError } = await adminClient.from('account_balances').upsert({
      user_id: data.user.id,
      wallet_name: 'Primary wallet',
      available_balance: 0,
      currency: 'USD',
    });

    if (walletError) {
      return jsonResponse({ error: walletError.message }, 500);
    }

    const { error: auditError } = await adminClient.from('audit_logs').insert({
      actor_user_id: caller.user.id,
      action: 'user.create',
      entity_type: 'user',
      entity_id: data.user.id,
      metadata: {
        role: targetRole,
        reason: body.reason ?? 'Admin user creation',
      },
    });

    if (auditError) {
      return jsonResponse({ error: auditError.message }, 500);
    }

    return jsonResponse({
      accepted: true,
      user: normalizeUser(data.user, { username, full_name: body.user?.fullName ?? null }),
    });
  }

  if (body.action === 'set_role') {
    const targetRole = body.role;

    if (!body.userId || !targetRole || !allowedRoles.includes(targetRole)) {
      return jsonResponse({ error: 'Invalid role payload' }, 400);
    }

    if (!canAssignRole(caller.role, targetRole)) {
      return jsonResponse({ error: 'Role assignment is not allowed' }, 403);
    }

    const {
      data: { user: existingUser },
      error: readError,
    } = await adminClient.auth.admin.getUserById(body.userId);

    if (readError || !existingUser) {
      return jsonResponse({ error: readError?.message ?? 'User not found' }, 404);
    }

    const { data, error } = await adminClient.auth.admin.updateUserById(body.userId, {
      app_metadata: {
        ...existingUser.app_metadata,
        role: targetRole,
      },
    });

    if (error || !data.user) {
      return jsonResponse({ error: error?.message ?? 'Role update failed' }, 500);
    }

    if (membershipRoles.includes(targetRole as MembershipRole)) {
      const { error: membershipError } = await adminClient.from('admin_memberships').upsert({
        user_id: body.userId,
        role: targetRole,
        mfa_required: true,
      });

      if (membershipError) {
        return jsonResponse({ error: membershipError.message }, 500);
      }
    } else {
      const { error: membershipError } = await adminClient
        .from('admin_memberships')
        .delete()
        .eq('user_id', body.userId);

      if (membershipError) {
        return jsonResponse({ error: membershipError.message }, 500);
      }
    }

    const { error: auditError } = await adminClient.from('audit_logs').insert({
      actor_user_id: caller.user.id,
      action: 'user.set_role',
      entity_type: 'user',
      entity_id: body.userId,
      metadata: {
        role: targetRole,
        reason: body.reason ?? 'Admin role update',
      },
    });

    if (auditError) {
      return jsonResponse({ error: auditError.message }, 500);
    }

    return jsonResponse({
      accepted: true,
      user: normalizeUser(data.user),
    });
  }

  return jsonResponse({ error: 'Unsupported user command' }, 400);
});
