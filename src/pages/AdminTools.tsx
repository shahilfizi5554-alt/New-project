import { KeyRound, LockKeyhole, Network, ShieldCheck } from 'lucide-react';
import Card from '../components/Card';
import Table, { type TableColumn } from '../components/Table';
import { getRlsChecklist, type RlsChecklistItem } from '../services/rls';

type RoleRow = {
  role: string;
  access: string;
  controls: string;
};

type ToolCard = {
  title: string;
  detail: string;
  icon: typeof KeyRound;
  tone: string;
};

const roles: RoleRow[] = [
  {
    role: 'Super Admin',
    access: 'All modules, API keys, security, platform settings',
    controls: 'MFA, IP allowlist, dual approval',
  },
  {
    role: 'Finance',
    access: 'Wallets, deposits, withdrawals, reports',
    controls: 'Payout review and audit reason',
  },
  {
    role: 'Operator',
    access: 'Games, rounds, promotions, notifications',
    controls: 'No direct wallet mutation',
  },
  {
    role: 'Support',
    access: 'User lookup and read-only activity',
    controls: 'No payment or API key access',
  },
];

const rlsColumns: TableColumn<RlsChecklistItem>[] = [
  { key: 'table', header: 'Table', className: 'whitespace-nowrap font-semibold text-ink' },
  { key: 'policy', header: 'Policy' },
  { key: 'purpose', header: 'Purpose' },
];

const roleColumns: TableColumn<RoleRow>[] = [
  { key: 'role', header: 'Role', className: 'whitespace-nowrap font-semibold text-ink' },
  { key: 'access', header: 'Access' },
  { key: 'controls', header: 'Controls' },
];

const toolCards: ToolCard[] = [
  {
    title: 'JWT Auth',
    detail: 'Supabase Auth sessions',
    icon: LockKeyhole,
    tone: 'text-moss bg-moss/10',
  },
  {
    title: 'RLS',
    detail: 'Every exposed table protected',
    icon: ShieldCheck,
    tone: 'text-plum bg-plum/10',
  },
  {
    title: 'IP Rules',
    detail: 'Admin membership allowlists',
    icon: Network,
    tone: 'text-coral bg-coral/10',
  },
  {
    title: 'API Keys',
    detail: 'Hashed server-side storage',
    icon: KeyRound,
    tone: 'text-zinc-700 bg-zinc-100',
  },
];

export default function AdminTools() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-plum">Operations</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">Admin Tools</h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {toolCards.map((tool) => {
          const Icon = tool.icon;

          return (
            <Card key={tool.title} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-zinc-500">{tool.title}</p>
                  <p className="mt-2 text-sm font-semibold text-ink">{tool.detail}</p>
                </div>
                <div className={`grid size-11 place-items-center rounded-lg ${tool.tone}`}>
                  <Icon className="size-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card title="Role permissions" description="Role model for admin, finance, operator, and support panels." noPadding>
        <Table columns={roleColumns} rows={roles} getRowKey={(row) => row.role} />
      </Card>

      <Card title="RLS checklist" description="Current Supabase policy coverage for production tables." noPadding>
        <Table columns={rlsColumns} rows={getRlsChecklist()} getRowKey={(row) => row.table} />
      </Card>
    </div>
  );
}
