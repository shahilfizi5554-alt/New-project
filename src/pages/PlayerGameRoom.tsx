import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Gamepad2,
  History,
  Info,
  ShieldCheck,
  UsersRound,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import type { AuthUser } from '../services/auth';
import { getPublicGames, type GameRecord } from '../services/games';
import { fallbackGames, formatInterval, gameArtwork, PlayerHeader } from './GamingPlatform';

type PlayerGameRoomProps = {
  user: AuthUser | null;
};

export default function PlayerGameRoom({ user }: PlayerGameRoomProps) {
  const { slug = '' } = useParams();
  const [games, setGames] = useState<GameRecord[]>(fallbackGames);
  const [selection, setSelection] = useState('');
  const [notice, setNotice] = useState('Choose an option to join the free demo round.');
  const game = useMemo(() => games.find((item) => item.slug === slug), [games, slug]);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getPublicGames()
      .then((records) => {
        if (!cancelled && records.length > 0) setGames(records);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!game) return;
    setSecondsLeft(Math.min(game.round_interval_seconds, 300));
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => (current <= 1 ? Math.min(game.round_interval_seconds, 300) : current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [game]);

  if (!game) {
    return (
      <div className="min-h-screen bg-[#f5f6f2]">
        <PlayerHeader user={user} />
        <main className="mx-auto max-w-3xl px-4 py-20 text-center">
          <Gamepad2 className="mx-auto size-10 text-zinc-400" />
          <h1 className="mt-5 text-3xl font-bold">Game not found</h1>
          <Link to="/" className="mt-6 inline-flex items-center gap-2 font-bold text-[#2f6f4e]">
            <ArrowLeft className="size-4" /> Back to game lobby
          </Link>
        </main>
      </div>
    );
  }

  const options = getOptions(game);

  function joinDemoRound() {
    if (!selection) {
      setNotice('Select an option before joining the demo round.');
      return;
    }
    setNotice(`${selection} entered in free-play mode. No funds were used.`);
  }

  return (
    <div className="min-h-screen bg-[#f3f4f0] text-[#18181b]">
      <PlayerHeader user={user} />
      <main>
        <section className="relative overflow-hidden bg-[#151816] text-white">
          <img
            src={gameArtwork[game.slug]}
            alt={`${game.name} game`}
            className="absolute inset-0 size-full object-cover opacity-30"
          />
          <div className="relative mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
            <Link to="/" className="focus-ring inline-flex items-center gap-2 text-sm font-semibold text-white/70 hover:text-white">
              <ArrowLeft className="size-4" /> Game lobby
            </Link>
            <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-bold uppercase text-[#57c784]">{game.rules.category || game.game_type}</p>
                <h1 className="mt-2 text-4xl font-bold">{game.name}</h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75">{game.rules.description}</p>
              </div>
              <div className="flex gap-3">
                <Metric icon={UsersRound} label="Playing" value={game.rules.players || 'Live'} />
                <Metric icon={ShieldCheck} label="Certified RTP" value={`${Number(game.certified_rtp).toFixed(1)}%`} />
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-8">
          <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-[0_12px_32px_rgba(24,24,27,0.07)]">
            <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold">Free-play round</h2>
                <p className="mt-1 text-sm text-zinc-500">Practice the selection flow without a deposit.</p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-lg bg-[#18181b] px-3 py-2 text-sm font-bold text-white">
                <Clock3 className="size-4 text-[#f0b44d]" />
                {formatCountdown(secondsLeft)}
              </div>
            </div>

            <div className="p-5">
              <p className="text-sm font-semibold text-zinc-700">{getPrompt(game)}</p>
              <div className={`mt-4 grid gap-3 ${options.length > 6 ? 'grid-cols-5 sm:grid-cols-10' : 'grid-cols-2 sm:grid-cols-3'}`}>
                {options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setSelection(option);
                      setNotice(`${option} selected. Ready for free-play entry.`);
                    }}
                    className={`focus-ring min-h-12 rounded-lg border px-3 py-2 text-sm font-bold ${
                      selection === option
                        ? 'border-[#2f6f4e] bg-[#2f6f4e] text-white'
                        : 'border-zinc-200 bg-white hover:border-[#2f6f4e] hover:bg-[#2f6f4e]/5'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>

              <div className="mt-6 rounded-lg border border-zinc-200 bg-[#f7f7f4] p-4">
                <div className="flex gap-3">
                  <Info className="mt-0.5 size-4 shrink-0 text-[#2f6f4e]" />
                  <p role="status" className="text-sm leading-6 text-zinc-600">{notice}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={joinDemoRound}
                className="focus-ring mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#d95f45] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#c94f37]"
              >
                <CheckCircle2 className="size-4" /> Join free demo
              </button>
            </div>
          </section>

          <aside className="space-y-5">
            <section className="rounded-lg border border-zinc-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-5 text-[#2f6f4e]" />
                <h2 className="font-bold">Round details</h2>
              </div>
              <dl className="mt-5 space-y-4 text-sm">
                <Detail label="Mode" value="Free play" />
                <Detail label="Round interval" value={formatInterval(game.round_interval_seconds)} />
                <Detail label="Certified RTP" value={`${Number(game.certified_rtp).toFixed(1)}%`} />
                <Detail label="Cash entry" value="Disabled" />
              </dl>
            </section>

            <section className="rounded-lg border border-zinc-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <History className="size-5 text-[#d95f45]" />
                <h2 className="font-bold">Recent demo rounds</h2>
              </div>
              <div className="mt-5 space-y-3">
                {['Practice 1048', 'Practice 1047', 'Practice 1046'].map((round, index) => (
                  <div key={round} className="flex items-center justify-between border-b border-zinc-100 pb-3 text-sm last:border-0 last:pb-0">
                    <span className="font-medium">{round}</span>
                    <span className="text-zinc-500">{index === 0 ? 'Open' : 'Demo only'}</span>
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof ShieldCheck; label: string; value: string }) {
  return (
    <div className="min-w-28 rounded-lg border border-white/20 bg-black/25 px-3 py-2">
      <span className="flex items-center gap-1.5 text-xs text-white/60"><Icon className="size-3.5" />{label}</span>
      <span className="mt-1 block font-bold">{value}</span>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-zinc-500">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}

function getOptions(game: GameRecord) {
  if (game.game_type === 'wingo') return ['Green', 'Red', 'Violet', '0', '1', '2', '3', '4', '5', '6'];
  if (game.game_type === 'k3') return ['Small', 'Big', 'Odd', 'Even', 'Triple', 'Pair'];
  if (game.game_type === '5d') return ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  return ['Green', 'Coral', 'White', 'Gold', 'Black', 'Surprise'];
}

function getPrompt(game: GameRecord) {
  if (game.game_type === 'wingo') return 'Choose a color or number';
  if (game.game_type === 'k3') return 'Choose a dice outcome';
  if (game.game_type === '5d') return 'Choose a practice digit';
  return 'Choose a wheel segment';
}

function formatCountdown(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
}
