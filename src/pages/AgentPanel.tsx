import { Network, UsersRound } from 'lucide-react';
import Card from '../components/Card';

const agents = [
  ['AG-001', 'Kiran Agency', '184', '$8,420', '$1,126', 'Active'],
  ['AG-002', 'North Hub', '96', '$4,210', '$620', 'Active'],
  ['AG-003', 'Metro Partners', '55', '$1,920', '$210', 'Review'],
];

export default function AgentPanel() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-coral">Agent network</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">Agent Panel</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Active agents</p>
          <p className="mt-2 text-3xl font-bold text-ink">42</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Downline users</p>
          <p className="mt-2 text-3xl font-bold text-ink">3,214</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Commission due</p>
          <p className="mt-2 text-3xl font-bold text-ink">$12,880</p>
        </Card>
      </div>
      <Card className="overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-lg bg-coral/10 text-coral">
              <Network className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">Agent statistics</h2>
              <p className="text-sm text-zinc-500">Referral volume, revenue, and commission tracking.</p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Agent ID</th>
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Users</th>
                <th className="px-5 py-3 font-semibold">Revenue</th>
                <th className="px-5 py-3 font-semibold">Commission</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {agents.map(([id, name, users, revenue, commission, status]) => (
                <tr key={id}>
                  <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-semibold text-ink">{id}</td>
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">{name}</td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="inline-flex items-center gap-1 text-zinc-700">
                      <UsersRound className="size-4" />
                      {users}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">{revenue}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-zinc-700">{commission}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-zinc-700">{status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
