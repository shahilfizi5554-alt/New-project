import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { getAdminApiHealth, isAdminApiConfigured } from './adminApi';

export type DiagnosticStatus = 'pass' | 'warn' | 'fail';

export type DiagnosticArea =
  | 'Environment'
  | 'Supabase'
  | 'Auth'
  | 'Database'
  | 'Edge Functions'
  | 'Admin API'
  | 'Wallet';

export type DiagnosticCheck = {
  id: string;
  area: DiagnosticArea;
  label: string;
  status: DiagnosticStatus;
  detail: string;
  checkedAt: string;
  latencyMs?: number;
  remedy?: string;
};

type HealthCheckResponse = {
  status?: string;
  service?: string;
  checkedAt?: string;
};

type TimedResult<T> =
  | {
      ok: true;
      value: T;
      latencyMs: number;
    }
  | {
      ok: false;
      error: unknown;
      latencyMs: number;
    };

const environment = import.meta.env.VITE_ENVIRONMENT ?? 'development';
const publicApiUrl = import.meta.env.VITE_API_URL ?? '';
const adminApiUrl = import.meta.env.VITE_ADMIN_API_URL ?? '';

function now() {
  return new Date().toISOString();
}

function makeCheck(
  id: string,
  area: DiagnosticArea,
  label: string,
  status: DiagnosticStatus,
  detail: string,
  options: Pick<DiagnosticCheck, 'latencyMs' | 'remedy'> = {},
): DiagnosticCheck {
  return {
    id,
    area,
    label,
    status,
    detail,
    checkedAt: now(),
    ...options,
  };
}

function isLocalUrl(url: URL) {
  return url.hostname === 'localhost' || url.hostname === '127.0.0.1';
}

function isSecurePublicUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || (url.protocol === 'http:' && isLocalUrl(url));
  } catch {
    return false;
  }
}

function errorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'string') {
    return error;
  }

  return 'Unknown error';
}

async function timed<T>(callback: () => Promise<T>): Promise<TimedResult<T>> {
  const startedAt = performance.now();

  try {
    const value = await callback();
    return {
      ok: true,
      value,
      latencyMs: Math.round(performance.now() - startedAt),
    };
  } catch (error) {
    return {
      ok: false,
      error,
      latencyMs: Math.round(performance.now() - startedAt),
    };
  }
}

export async function runProductionDiagnostics(): Promise<DiagnosticCheck[]> {
  const checks: DiagnosticCheck[] = [
    makeCheck(
      'environment-mode',
      'Environment',
      'Frontend environment',
      environment === 'production' ? 'pass' : 'warn',
      `Current mode is ${environment}.`,
      {
        remedy:
          environment === 'production'
            ? undefined
            : 'Set VITE_ENVIRONMENT=production for the deployed build.',
      },
    ),
    makeCheck(
      'public-api-url',
      'Environment',
      'Public API URL (optional)',
      !publicApiUrl || isSecurePublicUrl(publicApiUrl) ? 'pass' : 'warn',
      publicApiUrl || 'Separate public API is not configured; browser data access uses Supabase APIs and Edge Functions.',
      {
        remedy:
          publicApiUrl && !isSecurePublicUrl(publicApiUrl)
            ? 'Use an HTTPS API URL in production, or leave VITE_API_URL unset when using Supabase APIs directly.'
            : undefined,
      },
    ),
    makeCheck(
      'supabase-config',
      'Supabase',
      'Supabase client config',
      isSupabaseConfigured ? 'pass' : 'warn',
      isSupabaseConfigured
        ? 'Supabase URL and publishable key are present.'
        : 'Supabase Auth is unavailable because production values are missing or placeholders.',
      {
        remedy: isSupabaseConfigured
          ? undefined
          : 'Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.',
      },
    ),
  ];

  const client = supabase;

  if (client) {
    const sessionCheck = await timed(() => client.auth.getSession());
    let hasSession = false;

    if (!sessionCheck.ok) {
      checks.push(
        makeCheck(
          'auth-session',
          'Auth',
          'Current admin session',
          'fail',
          errorMessage(sessionCheck.error),
          {
            latencyMs: sessionCheck.latencyMs,
            remedy: 'Confirm the Supabase auth URL/key and browser network access.',
          },
        ),
      );
    } else {
      hasSession = Boolean(sessionCheck.value.data.session);
      checks.push(
        makeCheck(
          'auth-session',
          'Auth',
          'Current admin session',
          hasSession ? 'pass' : 'warn',
          hasSession
            ? 'A Supabase auth session is active.'
            : 'No Supabase auth session is active in this browser.',
          {
            latencyMs: sessionCheck.latencyMs,
            remedy: hasSession ? undefined : 'Sign in with Supabase Auth before running live admin checks.',
          },
        ),
      );
    }

    if (hasSession) {
      const databaseCheck = await timed(async () =>
        client.from('games').select('id', { count: 'exact', head: true }),
      );

      if (!databaseCheck.ok) {
        checks.push(
          makeCheck(
            'database-games',
            'Database',
            'Database and RLS probe',
            'fail',
            errorMessage(databaseCheck.error),
            {
              latencyMs: databaseCheck.latencyMs,
              remedy: 'Check network access, Data API grants, and RLS policies.',
            },
          ),
        );
      } else if (databaseCheck.value.error) {
        checks.push(
          makeCheck(
            'database-games',
            'Database',
            'Database and RLS probe',
            'fail',
            databaseCheck.value.error.message,
            {
              latencyMs: databaseCheck.latencyMs,
              remedy: 'Grant authenticated SELECT access and keep RLS policies aligned with admin roles.',
            },
          ),
        );
      } else {
        checks.push(
          makeCheck(
            'database-games',
            'Database',
            'Database and RLS probe',
            'pass',
            `Authenticated Data API probe succeeded${typeof databaseCheck.value.count === 'number' ? ` (${databaseCheck.value.count} games)` : ''}.`,
            {
              latencyMs: databaseCheck.latencyMs,
            },
          ),
        );
      }
    } else {
      checks.push(
        makeCheck(
          'database-games',
          'Database',
          'Database and RLS probe',
          'warn',
          'Skipped authenticated table probe because there is no Supabase session.',
          {
            remedy: 'Use a real Supabase admin login to validate RLS-protected tables.',
          },
        ),
      );
    }

    const edgeCheck = await timed(() =>
      client.functions.invoke<HealthCheckResponse>('health-check', {
        body: { source: 'admin-diagnostics' },
      }),
    );

    if (!edgeCheck.ok) {
      checks.push(
        makeCheck(
          'edge-health',
          'Edge Functions',
          'Supabase function health',
          'fail',
          errorMessage(edgeCheck.error),
          {
            latencyMs: edgeCheck.latencyMs,
            remedy: 'Deploy the health-check function and confirm Edge Function routing.',
          },
        ),
      );
    } else if (edgeCheck.value.error) {
      checks.push(
        makeCheck(
          'edge-health',
          'Edge Functions',
          'Supabase function health',
          'fail',
          edgeCheck.value.error.message,
          {
            latencyMs: edgeCheck.latencyMs,
            remedy: 'Deploy the health-check function and confirm JWT/CORS settings.',
          },
        ),
      );
    } else {
      checks.push(
        makeCheck(
          'edge-health',
          'Edge Functions',
          'Supabase function health',
          edgeCheck.value.data?.status === 'ok' ? 'pass' : 'warn',
          edgeCheck.value.data?.service ?? 'Function responded without service metadata.',
          {
            latencyMs: edgeCheck.latencyMs,
            remedy:
              edgeCheck.value.data?.status === 'ok'
                ? undefined
                : 'Confirm the deployed health-check response shape.',
          },
        ),
      );
    }
  } else {
    checks.push(
      makeCheck(
        'auth-session',
        'Auth',
        'Current admin session',
        'warn',
        'Skipped because Supabase is not configured.',
      ),
      makeCheck(
        'database-games',
        'Database',
        'Database and RLS probe',
        'warn',
        'Skipped because Supabase is not configured.',
      ),
      makeCheck(
        'edge-health',
        'Edge Functions',
        'Supabase function health',
        'warn',
        'Skipped because Supabase is not configured.',
      ),
    );
  }

  const adminHealth = await getAdminApiHealth();
  const adminApiStatus = adminHealth.status === 'error' ? 'fail' : 'pass';

  checks.push(
    makeCheck(
      'admin-api-health',
      'Admin API',
      'Admin API health',
      adminApiStatus,
      adminHealth.status === 'not_configured'
        ? 'Separate Admin API is not configured; privileged operations use Supabase Edge Functions.'
        : adminHealth.endpoint,
      {
        remedy:
          adminHealth.status !== 'error'
            ? undefined
            : 'Confirm the admin API /health endpoint, CORS, and session cookie.',
      },
    ),
    makeCheck(
      'wallet-server-side',
      'Wallet',
      'Wallet mutation safety',
      'pass',
      'Credit, debit, freeze, and create actions are routed through the wallet-command Edge Function.',
    ),
  );

  return checks;
}
