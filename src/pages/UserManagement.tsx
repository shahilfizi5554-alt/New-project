import { useMemo, useState } from 'react';
import { MoreHorizontal, Search, ShieldCheck, UserPlus, UsersRound } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';

type UserStatus = 'Active' | 'Invited' | 'Suspended';

type ManagedUser = {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'Manager' | 'Analyst' | 'Viewer';
  status: UserStatus;
  balance: string;
  lastActive: string;
};

const initialUsers: ManagedUser[] = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john@example.com',
    role: 'Admin',
    status: 'Active',
    balance: '$12,480.00',
    lastActive: '1 hour ago',
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane@example.com',
    role: 'Manager',
    status: 'Active',
    balance: '$8,920.50',
    lastActive: '5 minutes ago',
  },
  {
    id: 3,
    name: 'Ravi Kumar',
    email: 'ravi@example.com',
    role: 'Analyst',
    status: 'Invited',
    balance: '$0.00',
    lastActive: 'Pending invite',
  },
  {
    id: 4,
    name: 'Amina Rahman',
    email: 'amina@example.com',
    role: 'Viewer',
    status: 'Suspended',
    balance: '$240.00',
    lastActive: '2 days ago',
  },
];

const statusClasses: Record<UserStatus, string> = {
  Active: 'bg-moss/10 text-moss',
  Invited: 'bg-plum/10 text-plum',
  Suspended: 'bg-coral/10 text-coral',
};

export default function UserManagement() {
  const [users, setUsers] = useState(initialUsers);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<UserStatus | 'All'>('All');
  const [selectedActionUserId, setSelectedActionUserId] = useState<number | null>(null);
  const [notice, setNotice] = useState('Ready to manage accounts.');

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesQuery = `${user.name} ${user.email} ${user.role}`
        .toLowerCase()
        .includes(query.toLowerCase());
      const matchesStatus = statusFilter === 'All' || user.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [query, statusFilter, users]);

  function toggleStatus(userId: number) {
    setUsers((currentUsers) =>
      currentUsers.map((user) =>
        user.id === userId
          ? {
              ...user,
              status: user.status === 'Suspended' ? 'Active' : 'Suspended',
            }
          : user,
      ),
    );
    const user = users.find((currentUser) => currentUser.id === userId);
    setNotice(`${user?.name ?? 'User'} status updated.`);
  }

  function addUser() {
    const nextId = Math.max(...users.map((user) => user.id)) + 1;
    const nextUser: ManagedUser = {
      id: nextId,
      name: `New User ${nextId}`,
      email: `new.user.${nextId}@example.com`,
      role: 'Viewer',
      status: 'Invited',
      balance: '$0.00',
      lastActive: 'Invite just created',
    };

    setUsers((currentUsers) => [nextUser, ...currentUsers]);
    setSelectedActionUserId(nextId);
    setNotice(`Invite created for ${nextUser.email}.`);
  }

  function promoteRole(userId: number) {
    const roleOrder: ManagedUser['role'][] = ['Viewer', 'Analyst', 'Manager', 'Admin'];
    let updatedUserName = 'User';

    setUsers((currentUsers) =>
      currentUsers.map((user) => {
        if (user.id !== userId) {
          return user;
        }

        const currentIndex = roleOrder.indexOf(user.role);
        const role = roleOrder[Math.min(currentIndex + 1, roleOrder.length - 1)];
        updatedUserName = user.name;

        return { ...user, role };
      }),
    );
    setNotice(`${updatedUserName} role updated.`);
  }

  function resendInvite(userId: number) {
    const user = users.find((currentUser) => currentUser.id === userId);
    setNotice(`Invite email queued for ${user?.email ?? 'selected user'}.`);
  }

  const selectedActionUser = users.find((user) => user.id === selectedActionUserId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-moss">Admin</p>
          <h1 className="mt-2 text-3xl font-bold text-ink">User Management</h1>
        </div>
        <Button type="button" onClick={addUser}>
          <UserPlus className="size-4" />
          Add user
        </Button>
      </div>

      <p className="rounded-lg border border-line bg-white px-4 py-3 text-sm font-medium text-zinc-700">
        {notice}
      </p>

      {selectedActionUser ? (
        <Card className="p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold text-ink">Actions for {selectedActionUser.name}</p>
              <p className="mt-1 text-sm text-zinc-500">
                {selectedActionUser.email} - {selectedActionUser.role} - {selectedActionUser.status}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="ghost" onClick={() => resendInvite(selectedActionUser.id)}>
                Resend invite
              </Button>
              <Button type="button" variant="ghost" onClick={() => promoteRole(selectedActionUser.id)}>
                Promote role
              </Button>
            </div>
          </div>
        </Card>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Total users</p>
          <p className="mt-2 text-3xl font-bold text-ink">{users.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Active users</p>
          <p className="mt-2 text-3xl font-bold text-ink">
            {users.filter((user) => user.status === 'Active').length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Pending invites</p>
          <p className="mt-2 text-3xl font-bold text-ink">
            {users.filter((user) => user.status === 'Invited').length}
          </p>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-10 place-items-center rounded-lg bg-moss/10 text-moss">
              <UsersRound className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">Accounts</h2>
              <p className="text-sm text-zinc-500">Manage roles, access, and account status.</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
            <label className="flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2">
              <Search className="size-4 shrink-0 text-zinc-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="min-w-0 border-0 bg-transparent text-sm outline-none"
                placeholder="Search users"
              />
            </label>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as UserStatus | 'All')}
              className="rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-moss/30"
            >
              <option>All</option>
              <option>Active</option>
              <option>Invited</option>
              <option>Suspended</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-5 py-3 font-semibold">User</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Balance</th>
                <th className="px-5 py-3 font-semibold">Last active</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td className="whitespace-nowrap px-5 py-4">
                    <p className="font-semibold text-ink">{user.name}</p>
                    <p className="text-xs text-zinc-500">{user.email}</p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-zinc-700">{user.role}</td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[user.status]}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 font-medium text-ink">{user.balance}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-zinc-600">{user.lastActive}</td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant={user.status === 'Suspended' ? 'primary' : 'ghost'}
                        onClick={() => toggleStatus(user.id)}
                      >
                        <ShieldCheck className="size-4" />
                        {user.status === 'Suspended' ? 'Activate' : 'Suspend'}
                      </Button>
                      <button
                        type="button"
                        aria-label={`More actions for ${user.name}`}
                        aria-expanded={selectedActionUserId === user.id}
                        onClick={() =>
                          setSelectedActionUserId((currentId) => (currentId === user.id ? null : user.id))
                        }
                        className="focus-ring inline-flex size-10 items-center justify-center rounded-lg border border-line bg-white text-zinc-600"
                      >
                        <MoreHorizontal className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
