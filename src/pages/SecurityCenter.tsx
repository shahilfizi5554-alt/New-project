import { AlertTriangle, CheckCircle2, KeyRound, Lock, ShieldCheck, TimerReset } from 'lucide-react';
import Card from '../components/Card';

const posture = [
  { label: 'MFA enforcement', value: 'Required', detail: 'Admins and finance roles', icon: KeyRound, tone: 'text-moss bg-moss/10' },
  { label: 'Role access', value: 'RBAC', detail: 'Least privilege groups', icon: Lock, tone: 'text-plum bg-plum/10' },
  { label: 'Audit coverage', value: '100%', detail: 'Every admin action logged', icon: ShieldCheck, tone: 'text-coral bg-coral/10' },
  { label: 'Session expiry', value: '15 min', detail: 'Re-auth for sensitive tasks', icon: TimerReset, tone: 'text-zinc-700 bg-zinc-100' },
];

const policies = [
  ['Super Admin', 'Full admin controls', 'MFA, IP allowlist, approval required'],
  ['Operations', 'User and game monitoring', 'No payout or secret access'],
  ['Finance', 'Balances and payout review', 'Dual approval for release'],
  ['Support', 'Read-only account lookup', 'No balance changes'],
];

const checks = [
  'Secrets kept server-side',
  'Webhook signatures required',
  'Admin commands require audit reason',
  'Risk controls use approval workflow',
  'Suspicious sessions flagged',
];

export default function SecurityCenter() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-moss">Platform security</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">Security Center</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {posture.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-zinc-500">{item.label}</p>
                  <p className="mt-2 text-2xl font-bold text-ink">{item.value}</p>
                </div>
                <div className={`grid size-11 place-items-center rounded-lg ${item.tone}`}>
                  <Icon className="size-5" />
                </div>
              </div>
              <p className="mt-4 text-sm font-medium text-zinc-600">{item.detail}</p>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.8fr]">
        <Card className="overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-lg font-semibold text-ink">Access matrix</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Scope</th>
                  <th className="px-5 py-3 font-semibold">Guardrail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {policies.map(([role, scope, guardrail]) => (
                  <tr key={role}>
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">{role}</td>
                    <td className="px-5 py-4 text-zinc-700">{scope}</td>
                    <td className="px-5 py-4 text-zinc-700">{guardrail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-lg bg-coral/10 text-coral">
              <AlertTriangle className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">Security checks</h2>
              <p className="text-sm text-zinc-500">Current admin platform posture.</p>
            </div>
          </div>
          <ul className="mt-5 space-y-3">
            {checks.map((check) => (
              <li key={check} className="flex items-center gap-3 text-sm text-zinc-700">
                <CheckCircle2 className="size-4 shrink-0 text-moss" />
                {check}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
