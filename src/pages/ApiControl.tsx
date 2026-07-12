import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  PlugZap,
  Power,
  RefreshCw,
  RotateCcw,
  ServerCog,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import { getAdminApiHealth, isAdminApiConfigured, type AdminApiHealth } from '../services/adminApi';
import {
  runProductionDiagnostics,
  type DiagnosticCheck,
  type DiagnosticStatus,
} from '../services/diagnostics';

const integrations = [
  { name: 'Game platform API', status: 'Ready', endpoint: '/games, /sessions, /limits' },
  { name: 'Webhook receiver', status: 'Signed', endpoint: '/webhooks/platform' },
  { name: 'Payout provider', status: 'Review', endpoint: '/payouts/review' },
  { name: 'Auth service', status: 'Ready', endpoint: '/auth/admin' },
];

const commands = [
  { label: 'Enable maintenance', icon: Power },
  { label: 'Freeze withdrawals', icon: ShieldAlert },
  { label: 'Sync game catalog', icon: RefreshCw },
  { label: 'Rotate webhook secret', icon: RotateCcw },
];

const statusStyles: Record<DiagnosticStatus, string> = {
  pass: 'bg-moss/10 text-moss',
  warn: 'bg-amber-100 text-amber-800',
  fail: 'bg-coral/10 text-coral',
};

const statusIcons = {
  pass: CheckCircle2,
  warn: AlertTriangle,
  fail: XCircle,
};

const healthLabels: Record<AdminApiHealth['status'], string> = {
  connected: 'Connected',
  not_configured: 'Not required',
  error: 'Error',
};

export default function ApiControl() {
  const [health, setHealth] = useState<AdminApiHealth>({
    status: 'not_configured',
    endpoint: 'Supabase Edge Functions',
    checkedAt: new Date().toISOString(),
  });
  const [diagnostics, setDiagnostics] = useState<DiagnosticCheck[]>([]);
  const [checking, setChecking] = useState(false);
  const [diagnosticsError, setDiagnosticsError] = useState<string | null>(null);
  const [commandState, setCommandState] = useState<Record<string, string>>({});

  const statusSummary = useMemo(
    () =>
      diagnostics.reduce<Record<DiagnosticStatus, number>>(
        (summary, check) => ({
          ...summary,
          [check.status]: summary[check.status] + 1,
        }),
        { pass: 0, warn: 0, fail: 0 },
      ),
    [diagnostics],
  );

  const refreshStatus = useCallback(async () => {
    setChecking(true);
    setDiagnosticsError(null);

    try {
      const [nextHealth, nextDiagnostics] = await Promise.all([
        getAdminApiHealth(),
        runProductionDiagnostics(),
      ]);

      setHealth(nextHealth);
      setDiagnostics(nextDiagnostics);
    } catch (error) {
      setDiagnosticsError(error instanceof Error ? error.message : 'Unable to run diagnostics.');
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  function queueCommand(label: string) {
    setCommandState((current) => ({
      ...current,
      [label]: `Queued ${new Date().toLocaleTimeString()}`,
    }));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-plum">Integration</p>
          <h1 className="mt-2 text-3xl font-bold text-ink">API Control</h1>
        </div>
        <Button type="button" variant="ghost" onClick={() => void refreshStatus()} disabled={checking}>
          <RefreshCw className={`size-4 ${checking ? 'animate-spin' : ''}`} />
          {checking ? 'Checking' : 'Run checks'}
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-zinc-500">Connection</p>
              <p className="mt-2 text-2xl font-bold text-ink">{healthLabels[health.status]}</p>
            </div>
            <div className="grid size-11 place-items-center rounded-lg bg-plum/10 text-plum">
              <PlugZap className="size-5" />
            </div>
          </div>
          <p className="mt-4 break-all text-sm font-medium text-zinc-600">{health.endpoint}</p>
        </Card>

        <Card className="p-5">
          <p className="text-sm text-zinc-500">API mode</p>
          <p className="mt-2 text-2xl font-bold text-ink">
            {isAdminApiConfigured ? 'Live backend' : 'Edge Functions'}
          </p>
          <p className="mt-4 text-sm font-medium text-zinc-600">
            Privileged commands use Supabase Edge Functions unless a separate Admin API is configured.
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-sm text-zinc-500">Last checked</p>
          <p className="mt-2 text-2xl font-bold text-ink">
            {new Intl.DateTimeFormat(undefined, {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }).format(new Date(health.checkedAt))}
          </p>
          <p className="mt-4 text-sm font-medium text-zinc-600">Health probe runs against `/health`.</p>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-lg bg-plum/10 text-plum">
                <ShieldAlert className="size-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-ink">Production readiness checks</h2>
                <p className="text-sm text-zinc-500">Environment, Supabase, RLS, Edge Functions, and admin API.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              {(['pass', 'warn', 'fail'] as DiagnosticStatus[]).map((status) => {
                const Icon = statusIcons[status];

                return (
                  <span
                    key={status}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 capitalize ${statusStyles[status]}`}
                  >
                    <Icon className="size-3.5" />
                    {statusSummary[status]} {status}
                  </span>
                );
              })}
            </div>
          </div>
          {diagnosticsError ? (
            <p className="mt-3 rounded-lg bg-coral/10 px-3 py-2 text-sm font-medium text-coral">
              {diagnosticsError}
            </p>
          ) : null}
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Area</th>
                <th className="px-5 py-3 font-semibold">Check</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Detail</th>
                <th className="px-5 py-3 font-semibold">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {diagnostics.length > 0 ? (
                diagnostics.map((check) => {
                  const Icon = statusIcons[check.status];

                  return (
                    <tr key={check.id}>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">{check.area}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-zinc-700">{check.label}</td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyles[check.status]}`}
                        >
                          <Icon className="size-3.5" />
                          {check.status}
                        </span>
                      </td>
                      <td className="min-w-[20rem] px-5 py-4 text-zinc-600">
                        <p>{check.detail}</p>
                        {check.remedy ? (
                          <p className="mt-1 text-xs font-medium text-zinc-500">{check.remedy}</p>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-zinc-600">
                        {typeof check.latencyMs === 'number' ? (
                          <span className="inline-flex items-center gap-1">
                            <Clock3 className="size-3.5" />
                            {check.latencyMs}ms
                          </span>
                        ) : (
                          'N/A'
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td className="px-5 py-6 text-sm text-zinc-500" colSpan={5}>
                    Run checks to validate production connectivity.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.9fr]">
        <Card className="overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-lg bg-plum/10 text-plum">
                <ServerCog className="size-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-ink">Connected services</h2>
                <p className="text-sm text-zinc-500">Admin panel API contract and integration health.</p>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Service</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Endpoint</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {integrations.map((integration) => (
                  <tr key={integration.name}>
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">{integration.name}</td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-moss/10 px-2.5 py-1 text-xs font-semibold text-moss">
                        <CheckCircle2 className="size-3.5" />
                        {integration.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-zinc-600">{integration.endpoint}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-lg font-semibold text-ink">Operational commands</h2>
          <div className="mt-4 grid gap-3">
            {commands.map((command) => {
              const Icon = command.icon;
              return (
                <button
                  key={command.label}
                  type="button"
                  onClick={() => queueCommand(command.label)}
                  className="focus-ring flex items-center justify-between rounded-lg border border-line bg-white px-4 py-3 text-left text-sm font-semibold text-ink hover:bg-zinc-50"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="size-4 text-plum" />
                    {command.label}
                  </span>
                  <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600">
                    {commandState[command.label] ?? 'Approval'}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
