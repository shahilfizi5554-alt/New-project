import { Megaphone, Trophy } from 'lucide-react';
import Card from '../components/Card';

const promotions = [
  ['Referral', '5% commission', 'Active', '2,140 participants'],
  ['VIP System', 'Tier rewards', 'Active', '318 VIP users'],
  ['Cashback', '2% weekly', 'Scheduled', '$4,820 budget'],
  ['Festival Bonus', 'Gift code + deposit boost', 'Draft', '$12,000 budget'],
];

export default function Promotions() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-plum">Growth</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">Promotions</h1>
      </div>
      <Card className="p-5">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-lg bg-plum/10 text-plum">
            <Megaphone className="size-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-ink">Campaigns</h2>
            <p className="text-sm text-zinc-500">Referral, VIP, cashback, and bonus programs.</p>
          </div>
        </div>
        <div className="mt-5 grid gap-3 lg:grid-cols-2">
          {promotions.map(([name, rule, status, detail]) => (
            <div key={name} className="rounded-lg border border-line bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">{name}</p>
                  <p className="mt-1 text-sm text-zinc-500">{rule}</p>
                </div>
                <Trophy className="size-5 text-coral" />
              </div>
              <div className="mt-4 flex items-center justify-between gap-3 text-sm">
                <span className="rounded-full bg-zinc-100 px-2.5 py-1 font-semibold text-zinc-700">{status}</span>
                <span className="text-zinc-500">{detail}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
