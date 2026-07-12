import { useState } from 'react';
import { CalendarClock, Gamepad2, ShieldCheck } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';

type GameRow = {
  name: string;
  type: string;
  rtp: string;
  interval: string;
  state: string;
};

const games: GameRow[] = [
  { name: 'Wingo', type: 'Lottery', rtp: '96.0%', interval: '3 minutes', state: 'Live' },
  { name: 'K3', type: 'Dice', rtp: '95.8%', interval: '1 minute', state: 'Live' },
  { name: '5D', type: 'Number draw', rtp: '96.2%', interval: '5 minutes', state: 'Review' },
  { name: 'Lottery', type: 'Scheduled draw', rtp: '94.5%', interval: 'Daily', state: 'Live' },
];

export default function Games() {
  const [selectedGame, setSelectedGame] = useState<GameRow | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-moss">Game catalog</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">Games</h1>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Live games</p>
          <p className="mt-2 text-3xl font-bold text-ink">12</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Live bets</p>
          <p className="mt-2 text-3xl font-bold text-ink">1,284</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Fairness state</p>
          <p className="mt-2 text-3xl font-bold text-ink">Audited</p>
        </Card>
      </div>
      <Card className="overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-lg bg-moss/10 text-moss">
              <Gamepad2 className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">Game configuration</h2>
              <p className="text-sm text-zinc-500">Certified RTP, public schedule, and operational state.</p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Game</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Certified RTP</th>
                <th className="px-5 py-3 font-semibold">Round interval</th>
                <th className="px-5 py-3 font-semibold">State</th>
                <th className="px-5 py-3 text-right font-semibold">Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {games.map((game) => (
                <tr key={game.name}>
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">{game.name}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-zinc-700">{game.type}</td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="inline-flex items-center gap-1 text-zinc-700">
                      <ShieldCheck className="size-4 text-moss" />
                      {game.rtp}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="inline-flex items-center gap-1 text-zinc-700">
                      <CalendarClock className="size-4 text-plum" />
                      {game.interval}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-zinc-700">{game.state}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <Button type="button" variant="ghost" onClick={() => setSelectedGame(game)}>
                      Review
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      {selectedGame ? (
        <Card className="p-5">
          <h2 className="text-lg font-semibold text-ink">{selectedGame.name} review</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            {selectedGame.type} game, {selectedGame.rtp} certified RTP, {selectedGame.interval} round interval,
            currently {selectedGame.state.toLowerCase()}.
          </p>
        </Card>
      ) : null}
    </div>
  );
}
