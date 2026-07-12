import { useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, ArrowRight, UserPlus } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Card from '../components/Card';
import { isAdminRole, type AuthUser, type SignUpResult } from '../services/auth';

type RegisterProps = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isSupabaseConfigured: boolean;
  onRegister: (email: string, password: string, username: string) => Promise<SignUpResult>;
};

export default function Register({
  user,
  isAuthenticated,
  isSupabaseConfigured,
  onRegister,
}: RegisterProps) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to={isAdminRole(user?.role) ? '/admin/dashboard' : '/player/wallet'} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      const result = await onRegister(email, password, username);

      if (result.needsEmailConfirmation) {
        setPassword('');
        setConfirmPassword('');
        setMessage('Check your email to confirm your account, then sign in.');
        return;
      }

      navigate(result.user && isAdminRole(result.user.role) ? '/admin/dashboard' : '/player/wallet', { replace: true });
    } catch (registerError) {
      setError(registerError instanceof Error ? registerError.message : 'Unable to register.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <Card className="w-full max-w-md p-6">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-plum">Create access</p>
            <h1 className="mt-2 text-3xl font-bold text-ink">Register</h1>
          </div>
          <div className="grid size-12 place-items-center rounded-lg bg-plum/10 text-plum">
            <UserPlus className="size-6" />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-zinc-700">Username</span>
            <input
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-plum/30"
              placeholder="john_doe"
              autoComplete="username"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-700">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-plum/30"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-700">Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-plum/30"
              placeholder="Choose a password"
              autoComplete="new-password"
              minLength={6}
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-700">Confirm password</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-plum/30"
              placeholder="Repeat the password"
              autoComplete="new-password"
              minLength={6}
              required
            />
          </label>

          {!isSupabaseConfigured ? (
            <p className="flex gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>Add Supabase URL and publishable key values before creating accounts.</span>
            </p>
          ) : null}

          {message ? (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {message}
            </p>
          ) : null}

          {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

          <Button
            type="submit"
            variant="secondary"
            className="w-full"
            disabled={submitting || !isSupabaseConfigured}
          >
            {submitting ? 'Creating account...' : 'Register'}
            <ArrowRight className="size-4" />
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-zinc-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-plum hover:underline">
            Login
          </Link>
        </p>
      </Card>
    </main>
  );
}
