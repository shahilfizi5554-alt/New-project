const adminApiUrl = import.meta.env.VITE_ADMIN_API_URL ?? '';

export const isAdminApiConfigured =
  adminApiUrl.startsWith('https://') && !adminApiUrl.includes('example.com');

export type AdminApiHealth = {
  status: 'connected' | 'not_configured' | 'error';
  endpoint: string;
  checkedAt: string;
};

export type AdminCommand =
  | 'enable_maintenance'
  | 'freeze_withdrawals'
  | 'sync_game_catalog'
  | 'rotate_webhook_secret';

async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  if (!isAdminApiConfigured) {
    throw new Error('Admin API is not configured.');
  }

  const response = await fetch(`${adminApiUrl}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Admin API request failed with ${response.status}.`);
  }

  return (await response.json()) as T;
}

export async function getAdminApiHealth(): Promise<AdminApiHealth> {
  if (!isAdminApiConfigured) {
    return {
      status: 'not_configured',
      endpoint: 'Supabase Edge Functions',
      checkedAt: new Date().toISOString(),
    };
  }

  try {
    const data = await adminFetch<{ status?: string }>('/health');
    return {
      status: data.status === 'ok' ? 'connected' : 'error',
      endpoint: adminApiUrl,
      checkedAt: new Date().toISOString(),
    };
  } catch {
    return {
      status: 'error',
      endpoint: adminApiUrl,
      checkedAt: new Date().toISOString(),
    };
  }
}

export async function runAdminCommand(command: AdminCommand) {
  return adminFetch<{ accepted: boolean; commandId: string }>('/admin/commands', {
    method: 'POST',
    body: JSON.stringify({ command }),
  });
}
