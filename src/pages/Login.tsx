import { useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, ArrowRight, Mail, ShieldCheck } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Card from '../components/Card';
import { isAdminRole, type AuthUser } from '../services/auth';

type LoginProps = {
  mode?: 'user' | 'admin';
  user: AuthUser | null;
  isAuthenticated: boolean;
  isSupabaseConfigured: boolean;
  onLogin: (email: string, password: string) => Promise<AuthUser>;
};

export default function Login({
  mode = 'user',
  user,
  isAuthenticated,
  isSupabaseConfigured,
  onLogin,
}: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminLogin = mode === 'admin';
  const from =
    (location.state as { from?: { pathname: string } } | null)?.from?.pathname ||
    (isAdminLogin ? '/admin/dashboard' : '/player/wallet');

  const isAuthenticatedAdmin = isAdminRole(user?.role);

  if (isAuthenticated && (!isAdminLogin || isAuthenticatedAdmin)) {
    return <Navigate to={defaultPathForUser(user, mode)} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const signedInUser = await onLogin(email, password);
      navigate(allowedPostLoginPath(from, signedInUser, mode), { replace: true });
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <Card className="w-full max-w-md p-6">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-moss">
              {isAdminLogin ? 'Admin panel' : 'Welcome back'}
            </p>
            <h1 className="mt-2 text-3xl font-bold text-ink">
              {isAdminLogin ? 'Admin Login' : 'Login'}
            </h1>
          </div>
          <div className="grid size-12 place-items-center rounded-lg bg-moss/10 text-moss">
            <ShieldCheck className="size-6" />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-zinc-700">Email</span>
            <span className="mt-1 flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-moss/30">
              <Mail className="size-4 text-zinc-400" />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none"
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </span>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-700">Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-moss/30"
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </label>

          {!isSupabaseConfigured ? (
            <p className="flex gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>Add Supabase URL and publishable key values before signing in.</span>
            </p>
          ) : null}

          {isAdminLogin && isAuthenticated && !isAuthenticatedAdmin ? (
            <p className="flex gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>Signed in as a player. Use an admin account to switch to the admin panel.</span>
            </p>
          ) : null}

          {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

          <Button type="submit" className="w-full" disabled={submitting || !isSupabaseConfigured}>
            {submitting ? 'Signing in...' : isAdminLogin ? 'Login to admin panel' : 'Login'}
            <ArrowRight className="size-4" />
          </Button>
        </form>

        {isAdminLogin ? (
          <p className="mt-5 text-center text-sm text-zinc-600">
            Player login?{' '}
            <Link to="/login" className="font-semibold text-moss hover:underline">
              Open user panel
            </Link>
          </p>
        ) : (
          <p className="mt-5 text-center text-sm text-zinc-600">
            Need an account?{' '}
            <Link to="/register" className="font-semibold text-moss hover:underline">
              Register
            </Link>
          </p>
        )}
      </Card>
    </main>
  );
}

function allowedPostLoginPath(path: string, user: AuthUser, mode: 'user' | 'admin') {
  if (mode === 'admin') {
    return isAdminRole(user.role) ? normalizeAdminPath(path) : '/player/wallet';
  }

  if (isAdminPath(path)) {
    return isAdminRole(user.role) ? normalizeAdminPath(path) : '/player/wallet';
  }

  return path;
}

function defaultPathForUser(user: AuthUser | null, mode: 'user' | 'admin') {
  if (mode === 'admin') {
    return isAdminRole(user?.role) ? '/admin/dashboard' : '/player/wallet';
  }

  return isAdminRole(user?.role) ? '/admin/dashboard' : '/player/wallet';
}

function isAdminPath(path: string) {
  return (
    path.startsWith('/admin/') ||
    (!['/', '/login', '/register'].includes(path) &&
      !path.startsWith('/play/') &&
      !path.startsWith('/player/'))
  );
}

function normalizeAdminPath(path: string) {
  const legacyAdminPaths: Record<string, string> = {
    '/dashboard': '/admin/dashboard',
    '/wallet': '/admin/wallet',
    '/payments': '/admin/payments',
    '/settings': '/admin/settings',
  };
  const supportedAdminPaths = new Set([
    '/admin/dashboard',
    '/admin/wallet',
    '/admin/payments',
    '/admin/settings',
  ]);

  if (path.startsWith('/admin/')) {
    return supportedAdminPaths.has(path) ? path : '/admin/dashboard';
  }

  return legacyAdminPaths[path] ?? '/admin/dashboard';
}
