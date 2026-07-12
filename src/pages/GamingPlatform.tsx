import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import {
  ArrowRight,
  CircleDollarSign,
  Clock3,
  Gamepad2,
  Menu,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserRound,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { isAdminRole, type AuthUser } from '../services/auth';
import { getPublicGames, type GameRecord } from '../services/games';
import {
  fallbackPublicWebsiteSettings,
  getPublicConfigValue,
  getPublicSiteColors,
  getPublicSiteMessage,
  loadPublicWebsiteSettings,
  type PublicSiteColors,
} from '../services/public-website';

type GamingPlatformProps = {
  user: AuthUser | null;
};

type PlayerPlatformStyle = CSSProperties &
  Record<
    '--player-primary' | '--player-accent' | '--player-text' | '--player-bg',
    string
  >;

export const fallbackGames: GameRecord[] = [
  {
    id: 'color-rush',
    slug: 'color-rush',
    name: 'Color Rush',
    game_type: 'wingo',
    certified_rtp: 96,
    house_edge: 4,
    round_interval_seconds: 180,
    status: 'live',
    rules: {
      category: 'Quick play',
      description: 'Follow the public color and number draw in a fast three-minute round.',
      players: '2.4K',
    },
  },
  {
    id: 'dice-arena',
    slug: 'dice-arena',
    name: 'Dice Arena',
    game_type: 'k3',
    certified_rtp: 95.8,
    house_edge: 4.2,
    round_interval_seconds: 60,
    status: 'live',
    rules: {
      category: 'Dice',
      description: 'Three precision dice, transparent rules, and one-minute rounds.',
      players: '1.8K',
    },
  },
  {
    id: 'number-matrix',
    slug: 'number-matrix',
    name: 'Number Matrix',
    game_type: '5d',
    certified_rtp: 96.2,
    house_edge: 3.8,
    round_interval_seconds: 300,
    status: 'live',
    rules: {
      category: 'Numbers',
      description: 'Build a five-digit selection and follow the scheduled public draw.',
      players: '940',
    },
  },
  {
    id: 'lucky-wheel',
    slug: 'lucky-wheel',
    name: 'Lucky Wheel',
    game_type: 'lottery',
    certified_rtp: 94.5,
    house_edge: 5.5,
    round_interval_seconds: 86400,
    status: 'live',
    rules: {
      category: 'Daily draw',
      description: 'A daily wheel event with a published schedule and fairness records.',
      players: '3.1K',
    },
  },
];

export const gameArtwork: Record<string, string> = {
  'color-rush': '/assets/games/color-rush.jpg',
  'dice-arena': '/assets/games/dice-arena.jpg',
  'number-matrix': '/assets/games/number-matrix.jpg',
  'lucky-wheel': '/assets/games/lucky-wheel.jpg',
};

export function PlayerHeader({ user, transparent = false }: GamingPlatformProps & { transparent?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className={`z-30 w-full ${transparent ? 'absolute inset-x-0 top-0 text-white' : 'border-b border-white/10 bg-[#111312] text-white'}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="focus-ring inline-flex items-center gap-2 font-bold">
          <span className="grid size-9 place-items-center rounded-lg bg-[#d95f45] text-white">
            <Gamepad2 className="size-5" />
          </span>
          <span>MyApp Play</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-semibold md:flex" aria-label="Player navigation">
          <a href="/#games" className="hover:text-[#f0b44d]">Games</a>
          <a href="/#fair-play" className="hover:text-[#f0b44d]">Fair play</a>
          <a href="/#rewards" className="hover:text-[#f0b44d]">Rewards</a>
          {user ? <Link to="/player/wallet" className="hover:text-[#f0b44d]">Wallet</Link> : null}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <span className="max-w-40 truncate px-2 text-sm text-white/75">{user.username || user.email}</span>
              {isAdminRole(user.role) ? (
                <Link to="/admin/dashboard" className="focus-ring rounded-lg border border-white/30 px-4 py-2 text-sm font-semibold hover:bg-white/10">
                  Admin
                </Link>
              ) : null}
              <Link to="/player/wallet" className="focus-ring rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#18181b] hover:bg-zinc-100">
                Wallet
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="focus-ring rounded-lg px-4 py-2 text-sm font-semibold hover:bg-white/10">Sign in</Link>
              <Link to="/register" className="focus-ring rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#18181b] hover:bg-zinc-100">Create account</Link>
            </>
          )}
        </div>

        <button
          type="button"
          title={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((open) => !open)}
          className="focus-ring grid size-10 place-items-center rounded-lg border border-white/30 md:hidden"
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {menuOpen ? (
        <div className="border-t border-white/15 bg-[#111312] px-4 py-4 md:hidden">
          <nav className="grid gap-2 text-sm font-semibold" aria-label="Mobile player navigation">
            <a href="/#games" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-white/10">Games</a>
            <a href="/#fair-play" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-white/10">Fair play</a>
            <a href="/#rewards" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 hover:bg-white/10">Rewards</a>
            {user && isAdminRole(user.role) ? (
              <Link to="/admin/dashboard" className="rounded-lg px-3 py-2 text-center hover:bg-white/10">
                Admin
              </Link>
            ) : null}
            <Link to={user ? '/player/wallet' : '/login'} className="mt-2 rounded-lg bg-white px-3 py-2 text-center text-[#18181b]">
              {user ? 'Wallet' : 'Sign in'}
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

export default function GamingPlatform({ user }: GamingPlatformProps) {
  const [games, setGames] = useState<GameRecord[]>(fallbackGames);
  const [catalogState, setCatalogState] = useState<'loading' | 'live' | 'fallback'>('loading');
  const [siteSettings, setSiteSettings] = useState(fallbackPublicWebsiteSettings);

  useEffect(() => {
    let cancelled = false;

    getPublicGames()
      .then((records) => {
        if (cancelled) return;
        if (records.length > 0) setGames(records);
        setCatalogState(records.length > 0 ? 'live' : 'fallback');
      })
      .catch(() => {
        if (!cancelled) setCatalogState('fallback');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    loadPublicWebsiteSettings().then((settings) => {
      if (!cancelled) {
        setSiteSettings(settings);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const playerCount = useMemo(
    () => games.reduce((total, game) => total + parsePlayerCount(game.rules.players), 0),
    [games],
  );
  const colors = useMemo(() => getPublicSiteColors(siteSettings), [siteSettings]);
  const platformStyle = useMemo<PlayerPlatformStyle>(
    () => ({
      '--player-primary': colors.primary,
      '--player-accent': colors.accent,
      '--player-text': colors.text,
      '--player-bg': colors.background,
    }),
    [colors],
  );
  const webMessage = useMemo(
    () =>
      getPublicSiteMessage(siteSettings, 'web-message', {
        title: 'Services online',
        message: 'Games, wallet, and rewards are available.',
      }),
    [siteSettings],
  );
  const welcomeMessage = useMemo(
    () =>
      getPublicSiteMessage(siteSettings, 'welcome-message', {
        title: 'Welcome to MyApp',
        message: 'Your account is ready. Explore the latest games and rewards.',
      }),
    [siteSettings],
  );
  const firstDepositBonus = getPublicConfigValue(
    siteSettings,
    'first-deposit',
    'First deposit bonus (%)',
    '10',
  );
  const inviteBonus = getPublicConfigValue(
    siteSettings,
    'invite-bonus',
    'New user bonus',
    '50',
  );

  if (siteSettings.siteStatus === 'Maintenance' && !isAdminRole(user?.role)) {
    return (
      <MaintenanceScreen
        user={user}
        settingsTitle={siteSettings.heroTitle}
        message={webMessage}
        colors={colors}
        platformStyle={platformStyle}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--player-bg)] text-[var(--player-text)]" style={platformStyle}>
      <section className="relative h-[calc(100svh-120px)] min-h-[500px] max-h-[680px] overflow-hidden bg-[#111312] text-white">
        <img src="/assets/games/lobby-hero.jpg" alt="MyApp Play game lobby with number draw, dice, number matrix, and prize wheel" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-black/35" />
        <PlayerHeader user={user} transparent />
        <div className="relative mx-auto flex h-full max-w-7xl items-end px-4 pb-12 pt-24 sm:px-6 sm:pb-16 lg:px-8">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/35 bg-black/25 px-3 py-1.5 text-xs font-semibold uppercase">
              <span className="size-2 rounded-full bg-[#57c784]" />
              {siteSettings.region} game lobby
            </div>
            <h1 className="text-4xl font-bold sm:text-5xl lg:text-6xl">{siteSettings.heroTitle}</h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-white/85 sm:text-lg">
              {siteSettings.heroSubtitle}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#games" style={{ backgroundColor: colors.accent }} className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold text-white">
                Explore games <ArrowRight className="size-4" />
              </a>
              <a href="#fair-play" className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/45 bg-black/20 px-5 py-2.5 text-sm font-bold hover:bg-black/35">
                <ShieldCheck className="size-4" /> Fair-play details
              </a>
            </div>
          </div>
        </div>
      </section>

      <main>
        <section className="border-b border-zinc-200 bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-zinc-200 px-4 py-5 sm:grid-cols-4 sm:px-6 lg:px-8">
            {[
              ['Live games', games.length.toString()],
              ['Players online', formatPlayers(playerCount)],
              ['Average RTP', `${(games.reduce((sum, game) => sum + Number(game.certified_rtp), 0) / games.length).toFixed(1)}%`],
              ['Region', siteSettings.region],
            ].map(([label, value]) => (
              <div key={label} className="px-3 py-2 text-center">
                <p className="text-lg font-bold sm:text-xl">{value}</p>
                <p className="mt-1 text-xs font-medium text-zinc-500">{label}</p>
              </div>
            ))}
          </div>
        </section>

        {webMessage || siteSettings.banners.length > 0 ? (
          <section className="border-b border-zinc-200 bg-white">
            <div className="mx-auto grid max-w-7xl gap-4 px-4 py-5 sm:px-6 lg:grid-cols-[1.2fr_2fr] lg:px-8">
              {webMessage ? (
                <div className="flex items-start gap-3 rounded-lg border border-zinc-200 p-4">
                  <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-[var(--player-primary)]/10 text-[var(--player-primary)]">
                    <Megaphone className="size-5" />
                  </div>
                  <div>
                    <p className="font-bold">{webMessage.title}</p>
                    <p className="mt-1 text-sm leading-6 text-zinc-600">{webMessage.message}</p>
                  </div>
                </div>
              ) : null}
              {siteSettings.banners.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {siteSettings.banners.slice(0, 2).map((banner) => (
                    <div key={banner.id} className="rounded-lg border border-zinc-200 bg-[var(--player-bg)] p-4">
                      <p className="text-xs font-bold uppercase text-[var(--player-primary)]">{banner.placement}</p>
                      <p className="mt-2 font-bold">{banner.title}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        <section id="games" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-bold uppercase text-[var(--player-primary)]">Live now</p>
              <h2 className="mt-2 text-3xl font-bold">Choose your game</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-zinc-600">
              Try every game in free-play mode. Catalog is {catalogState === 'live' ? 'synced with Supabase' : catalogState === 'loading' ? 'syncing' : 'using preview data'}.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {games.map((game) => (
              <article key={game.id} className="group overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-[0_12px_30px_rgba(24,24,27,0.07)]">
                <div className="relative aspect-square overflow-hidden bg-zinc-900">
                  <img src={gameArtwork[game.slug] ?? gameArtwork['number-matrix']} alt={`${game.name} game artwork`} className="size-full object-cover transition duration-300 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[var(--player-primary)] shadow">
                    <span className="size-1.5 rounded-full bg-[var(--player-primary)]" /> Live
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase text-zinc-500">{game.rules.category || game.game_type}</p>
                      <h3 className="mt-1 text-xl font-bold">{game.name}</h3>
                    </div>
                    <span className="rounded-md bg-[#f0b44d]/15 px-2 py-1 text-xs font-bold text-[#8a5b00]">{Number(game.certified_rtp).toFixed(1)}% RTP</span>
                  </div>
                  <p className="mt-3 min-h-12 text-sm leading-6 text-zinc-600">{game.rules.description}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs font-semibold text-zinc-500">
                    <span className="inline-flex items-center gap-1.5"><UserRound className="size-3.5" />{game.rules.players || 'Live'}</span>
                    <span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5" />{formatInterval(game.round_interval_seconds)}</span>
                  </div>
                  <Link to={`/play/${game.slug}`} style={{ backgroundColor: colors.primary }} className="focus-ring mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-white">
                    Play demo <ArrowRight className="size-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="fair-play" className="scroll-mt-20 bg-[#171a18] text-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:px-8">
            <div>
              <p className="text-sm font-bold uppercase text-[#57c784]">Fair play</p>
              <h2 className="mt-2 text-3xl font-bold">Rules before every round</h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-white/70">
                Each game publishes its certified return target, fixed schedule, and result history. Operators can pause a game, but cannot alter completed results.
              </p>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-white/15 bg-white/15 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, label: 'Certified RTP', value: '94.5–96.2%' },
                { icon: Clock3, label: 'Scheduled rounds', value: 'Public timing' },
                { icon: Trophy, label: 'Free-play mode', value: 'No cash entry' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="bg-[#171a18] p-5">
                    <Icon className="size-5 text-[#f0b44d]" />
                    <p className="mt-5 font-bold">{item.value}</p>
                    <p className="mt-1 text-xs text-white/55">{item.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="rewards" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8">
          {user && welcomeMessage ? (
            <div className="mb-8 rounded-lg border border-zinc-200 bg-white p-5">
              <p className="font-bold">{welcomeMessage.title}</p>
              <p className="mt-2 text-sm leading-6 text-zinc-600">{welcomeMessage.message}</p>
            </div>
          ) : null}
          <div className="grid gap-6 lg:grid-cols-3">
            {[
              { icon: Sparkles, title: 'Daily missions', detail: 'Complete free-play sessions and track progress.' },
              { icon: Trophy, title: 'First deposit rewards', detail: `${firstDepositBonus}% bonus can be managed from the admin panel.` },
              { icon: CircleDollarSign, title: 'Invite rewards', detail: `New-user reward setting: ${inviteBonus}.` },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="border-t-2 border-[#d95f45] py-5">
                  <Icon className="size-5 text-[var(--player-primary)]" />
                  <h3 className="mt-4 text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">{item.detail}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 MyApp Play. Region: {siteSettings.region}.</p>
          <p>18+ · Play responsibly · Admin-managed platform</p>
        </div>
      </footer>
    </div>
  );
}

function MaintenanceScreen({
  user,
  settingsTitle,
  message,
  colors,
  platformStyle,
}: {
  user: AuthUser | null;
  settingsTitle: string;
  message: { title: string; message: string } | null;
  colors: PublicSiteColors;
  platformStyle: PlayerPlatformStyle;
}) {
  return (
    <div className="min-h-screen bg-[var(--player-bg)] text-[var(--player-text)]" style={platformStyle}>
      <PlayerHeader user={user} />
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-3xl flex-col justify-center px-4 py-16 text-center sm:px-6">
        <div className="mx-auto grid size-14 place-items-center rounded-lg bg-white text-[var(--player-primary)] shadow-[0_12px_32px_rgba(24,24,27,0.08)]">
          <ShieldCheck className="size-7" />
        </div>
        <p className="mt-8 text-sm font-bold uppercase text-[var(--player-primary)]">Maintenance mode</p>
        <h1 className="mt-3 text-4xl font-bold sm:text-5xl">{settingsTitle}</h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-zinc-600">
          {message?.message ?? 'The platform is temporarily offline while administrators update settings.'}
        </p>
        <Link
          to="/login"
          style={{ backgroundColor: colors.accent }}
          className="focus-ring mx-auto mt-8 inline-flex min-h-11 items-center justify-center rounded-lg px-5 py-2.5 text-sm font-bold text-white"
        >
          Admin sign in
        </Link>
      </main>
    </div>
  );
}

function parsePlayerCount(value?: string) {
  if (!value) return 0;
  const number = Number.parseFloat(value);
  return value.toLowerCase().includes('k') ? number * 1000 : number;
}

function formatPlayers(value: number) {
  return value >= 1000 ? `${(value / 1000).toFixed(1)}K` : Math.round(value).toString();
}

export function formatInterval(seconds: number) {
  if (seconds >= 86400) return 'Daily';
  if (seconds >= 60) return `${Math.round(seconds / 60)} min`;
  return `${seconds} sec`;
}
