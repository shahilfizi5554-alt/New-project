import { Mail, UserRound } from 'lucide-react';
import Card from '../components/Card';
import type { AuthUser } from '../services/auth';

type ProfileProps = {
  user: AuthUser | null;
};

export default function Profile({ user }: ProfileProps) {
  const username = user?.username || 'john_doe';
  const email = user?.email || 'john@example.com';

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-plum">Account</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">Profile</h1>
      </div>

      <Card className="p-5">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="grid size-20 place-items-center rounded-lg bg-plum/10 text-plum">
            <UserRound className="size-10" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-bold text-ink">{username}</h2>
            <p className="mt-1 flex min-w-0 items-center gap-2 text-sm text-zinc-600">
              <Mail className="size-4 shrink-0" />
              <span className="truncate">{email}</span>
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-lg font-semibold text-ink">User information</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="font-medium text-zinc-500">Username</dt>
              <dd className="mt-1 text-ink">{username}</dd>
            </div>
            <div>
              <dt className="font-medium text-zinc-500">Email</dt>
              <dd className="mt-1 break-all text-ink">{email}</dd>
            </div>
          </dl>
        </Card>

        <Card className="p-5">
          <h2 className="text-lg font-semibold text-ink">Preferences</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="font-medium text-zinc-500">Theme</dt>
              <dd className="mt-1 text-ink">Light</dd>
            </div>
            <div>
              <dt className="font-medium text-zinc-500">Language</dt>
              <dd className="mt-1 text-ink">English</dd>
            </div>
            <div>
              <dt className="font-medium text-zinc-500">Notifications</dt>
              <dd className="mt-1 text-ink">Enabled</dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  );
}
