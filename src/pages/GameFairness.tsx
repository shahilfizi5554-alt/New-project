import { useState } from 'react';
import { AlertTriangle, Gamepad2, Gauge, PauseCircle, ShieldCheck, TrendingUp } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';

const fairnessMetrics = [
  { label: 'Observed win rate', value: '42.8%', detail: 'Across live sessions', icon: TrendingUp, tone: 'text-moss bg-moss/10' },
  { label: 'Published RTP', value: '96.1%', detail: 'Compliance-approved', icon: Gauge, tone: 'text-plum bg-plum/10' },
  { label: 'Variance band', value: '1.5%', detail: 'Alert threshold', icon: AlertTriangle, tone: 'text-coral bg-coral/10' },
  { label: 'RNG audit', value: 'Passed', detail: 'Latest certification check', icon: ShieldCheck, tone: 'text-zinc-700 bg-zinc-100' },
];

type MonitoredGame = {
  name: string;
  sessions: string;
  winRate: string;
  rtp: string;
  state: 'Live' | 'Review' | 'Paused';
};

const initialGames: MonitoredGame[] = [
  { name: 'Lucky Wheel', sessions: '4,218', winRate: '43.2%', rtp: '96.0%', state: 'Live' },
  { name: 'Crash Arena', sessions: '2,904', winRate: '38.7%', rtp: '95.8%', state: 'Live' },
  { name: 'Treasure Cards', sessions: '1,486', winRate: '47.5%', rtp: '96.3%', state: 'Review' },
  { name: 'Spin Match', sessions: '942', winRate: '41.1%', rtp: '95.9%', state: 'Paused' },
];

const controls = [
  ['Max stake', '$250', 'Requires finance approval above limit'],
  ['Daily loss limit', '$1,000', 'Applied per verified player'],
  ['Payout hold threshold', '$5,000', 'Manual review before release'],
  ['Published RTP target', '96%', 'Locked to certified game math'],
];

export default function GameFairness() {
  const [games, setGames] = useState(initialGames);
  const [platformPaused, setPlatformPaused] = useState(false);
  const [notice, setNotice] = useState('Fairness controls are ready.');

  function togglePlatform() {
    setPlatformPaused((current) => {
      const nextPaused = !current;
      setGames(nextPaused ? games.map((game) => ({ ...game, state: 'Paused' })) : initialGames);
      setNotice(nextPaused ? 'Platform paused across all monitored games.' : 'Platform resumed from certified states.');
      return nextPaused;
    });
  }

  function toggleGame(name: string) {
    setGames((currentGames) =>
      currentGames.map((game) =>
        game.name === name
          ? {
              ...game,
              state: game.state === 'Paused' ? 'Live' : 'Paused',
            }
          : game,
      ),
    );
    setNotice(`${name} state updated.`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-coral">Gaming controls</p>
          <h1 className="mt-2 text-3xl font-bold text-ink">Game Fairness</h1>
        </div>
        <Button type="button" variant={platformPaused ? 'primary' : 'danger'} onClick={togglePlatform}>
          <PauseCircle className="size-4" />
          {platformPaused ? 'Resume platform' : 'Pause platform'}
        </Button>
      </div>

      <p className="rounded-lg border border-line bg-white px-4 py-3 text-sm font-medium text-zinc-700">
        {notice}
      </p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {fairnessMetrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-zinc-500">{metric.label}</p>
                  <p className="mt-2 text-2xl font-bold text-ink">{metric.value}</p>
                </div>
                <div className={`grid size-11 place-items-center rounded-lg ${metric.tone}`}>
                  <Icon className="size-5" />
                </div>
              </div>
              <p className="mt-4 text-sm font-medium text-zinc-600">{metric.detail}</p>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <Card className="overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-lg bg-coral/10 text-coral">
                <Gamepad2 className="size-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-ink">Game monitoring</h2>
                <p className="text-sm text-zinc-500">Observed win-rate, RTP, sessions, and operational state.</p>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Game</th>
                  <th className="px-5 py-3 font-semibold">Sessions</th>
                  <th className="px-5 py-3 font-semibold">Win rate</th>
                  <th className="px-5 py-3 font-semibold">RTP</th>
                  <th className="px-5 py-3 font-semibold">State</th>
                  <th className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {games.map((game) => (
                  <tr key={game.name}>
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">{game.name}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-zinc-700">{game.sessions}</td>
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-ink">{game.winRate}</td>
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-ink">{game.rtp}</td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-700">
                        {game.state}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <Button type="button" variant="ghost" onClick={() => toggleGame(game.name)}>
                        {game.state === 'Paused' ? 'Resume' : 'Pause'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-lg font-semibold text-ink">Risk controls</h2>
          <div className="mt-4 space-y-3">
            {controls.map(([label, value, detail]) => (
              <div key={label} className="rounded-lg border border-line bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold text-ink">{label}</p>
                  <p className="font-bold text-ink">{value}</p>
                </div>
                <p className="mt-2 text-sm text-zinc-500">{detail}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
