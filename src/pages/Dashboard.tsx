import { lazy, Suspense } from 'react';
import {
  Activity,
  CreditCard,
  Gamepad2,
  Gift,
  Network,
  Globe,
  PieChart,
  ServerCog,
  SlidersHorizontal,
  ShieldCheck,
  UsersRound,
  WalletCards,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '../components/Card';

const RevenueChart = lazy(() => import('../components/RevenueChart'));

const metrics = [
  { label: 'Total users', value: '123', change: '+8 this week', icon: UsersRound, tone: 'text-moss bg-moss/10' },
  { label: 'Active sessions', value: '45', change: '12 live now', icon: Activity, tone: 'text-plum bg-plum/10' },
  { label: 'Protected rows', value: '100%', change: 'RLS enabled', icon: ShieldCheck, tone: 'text-coral bg-coral/10' },
  { label: 'Open invoices', value: '6', change: '2 pending review', icon: WalletCards, tone: 'text-zinc-700 bg-zinc-100' },
];

const activity = [
  'New account created for john@example.com',
  'Profile settings updated',
  'Dashboard viewed from a new browser',
  'Notification preferences saved',
];

const featureLinks = [
  {
    title: 'User management',
    detail: 'Review users, roles, status, and account actions.',
    path: '/admin/users',
    icon: UsersRound,
    tone: 'text-moss bg-moss/10',
  },
  {
    title: 'Balances',
    detail: 'Track wallet balances, pending amounts, and transactions.',
    path: '/admin/balances',
    icon: WalletCards,
    tone: 'text-plum bg-plum/10',
  },
  {
    title: 'Wallet system',
    detail: 'Operate wallet overview, demo controls, and transaction review.',
    path: '/admin/wallet',
    icon: WalletCards,
    tone: 'text-moss bg-moss/10',
  },
  {
    title: 'Deposits & withdrawals',
    detail: 'Review payment requests, statuses, provider refs, and payouts.',
    path: '/admin/payments',
    icon: CreditCard,
    tone: 'text-moss bg-moss/10',
  },
  {
    title: 'Gift codes',
    detail: 'Create and monitor gift code campaigns with usage limits.',
    path: '/admin/gift-codes',
    icon: Gift,
    tone: 'text-plum bg-plum/10',
  },
  {
    title: 'Agent panel',
    detail: 'Track agents, referrals, commissions, and downline stats.',
    path: '/admin/agents',
    icon: Network,
    tone: 'text-coral bg-coral/10',
  },
  {
    title: 'Games',
    detail: 'Manage Wingo, K3, 5D, Lottery, round schedules, and state.',
    path: '/admin/games',
    icon: Gamepad2,
    tone: 'text-moss bg-moss/10',
  },
  {
    title: 'Promotions',
    detail: 'Referral, VIP, cashback, and promotion campaign controls.',
    path: '/admin/promotions',
    icon: Gift,
    tone: 'text-plum bg-plum/10',
  },
  {
    title: 'Website management',
    detail: 'Control homepage content, navigation, SEO, banners, and maintenance mode.',
    path: '/admin/website-management',
    icon: Globe,
    tone: 'text-moss bg-moss/10',
  },
  {
    title: 'Reports',
    detail: 'Revenue, agent, payment, game, and audit analytics.',
    path: '/admin/reports',
    icon: PieChart,
    tone: 'text-coral bg-coral/10',
  },
  {
    title: 'Activity log',
    detail: 'Audit sign-ins, profile changes, and settings events.',
    path: '/admin/activity',
    icon: Activity,
    tone: 'text-coral bg-coral/10',
  },
  {
    title: 'Security center',
    detail: 'Review MFA, RBAC, session policy, and admin audit posture.',
    path: '/admin/security',
    icon: ShieldCheck,
    tone: 'text-moss bg-moss/10',
  },
  {
    title: 'API control',
    detail: 'Connect backend services, webhooks, and safe platform commands.',
    path: '/admin/api-control',
    icon: ServerCog,
    tone: 'text-plum bg-plum/10',
  },
  {
    title: 'Admin tools',
    detail: 'Review role permissions, RLS coverage, IP rules, and API key posture.',
    path: '/admin/tools',
    icon: SlidersHorizontal,
    tone: 'text-moss bg-moss/10',
  },
  {
    title: 'Game fairness',
    detail: 'Monitor RTP, observed win-rate, risk limits, and game state.',
    path: '/admin/game-fairness',
    icon: Gamepad2,
    tone: 'text-coral bg-coral/10',
  },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-moss">Overview</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">Dashboard</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label} className="p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-zinc-500">{metric.label}</p>
                  <p className="mt-2 text-3xl font-bold text-ink">{metric.value}</p>
                </div>
                <div className={`grid size-11 shrink-0 place-items-center rounded-lg ${metric.tone}`}>
                  <Icon className="size-5" />
                </div>
              </div>
              <p className="mt-4 text-sm font-medium text-zinc-600">{metric.change}</p>
            </Card>
          );
        })}
      </div>

      <Card className="p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-ink">Revenue graph</h2>
            <p className="text-sm text-zinc-500">Deposits vs withdrawals across the last six months.</p>
          </div>
          <span className="w-fit rounded-full bg-moss/10 px-3 py-1 text-xs font-semibold text-moss">
            Live-ready
          </span>
        </div>
        <Suspense fallback={<div className="grid h-[300px] place-items-center text-sm text-zinc-500">Loading chart...</div>}>
          <RevenueChart />
        </Suspense>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        {featureLinks.map((feature) => {
          const Icon = feature.icon;
          return (
            <Link key={feature.path} to={feature.path} className="block">
              <Card className="h-full p-5 transition hover:-translate-y-0.5 hover:shadow-soft">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold text-ink">{feature.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-zinc-600">{feature.detail}</p>
                  </div>
                  <div className={`grid size-11 shrink-0 place-items-center rounded-lg ${feature.tone}`}>
                    <Icon className="size-5" />
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card className="overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-lg font-semibold text-ink">User pipeline</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Last active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {[
                  ['John Doe', 'Admin', 'Active', '1 hour ago'],
                  ['Jane Smith', 'Designer', 'Active', '5 minutes ago'],
                  ['Ravi Kumar', 'Analyst', 'Invited', 'Yesterday'],
                ].map(([name, role, status, lastActive]) => (
                  <tr key={name}>
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-ink">{name}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-zinc-600">{role}</td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="rounded-full bg-moss/10 px-2.5 py-1 text-xs font-semibold text-moss">
                        {status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-zinc-600">{lastActive}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-lg font-semibold text-ink">Recent activity</h2>
          <ul className="mt-4 space-y-3">
            {activity.map((item) => (
              <li key={item} className="flex gap-3 text-sm text-zinc-700">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-coral" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
