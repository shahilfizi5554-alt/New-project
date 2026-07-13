import { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Ban, Plus, WalletCards } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Table, { type TableColumn } from '../components/Table';

type WalletTransactionRow = {
  id: string;
  type: 'Deposit' | 'Withdrawal' | 'Bet' | 'Bonus';
  amount: string;
  status: 'Settled' | 'Pending' | 'Review';
  reference: string;
  createdAt: string;
};

const initialTransactions: WalletTransactionRow[] = [
  {
    id: 'WTX-1008',
    type: 'Deposit',
    amount: '+$100.00',
    status: 'Settled',
    reference: 'DEP-DEMO-001',
    createdAt: 'Today, 10:30 AM',
  },
  {
    id: 'WTX-1007',
    type: 'Withdrawal',
    amount: '-$50.00',
    status: 'Pending',
    reference: 'WDR-DEMO-001',
    createdAt: 'Today, 9:10 AM',
  },
  {
    id: 'WTX-1006',
    type: 'Bonus',
    amount: '+$25.00',
    status: 'Settled',
    reference: 'WELCOME100',
    createdAt: 'Yesterday',
  },
];

const columns: TableColumn<WalletTransactionRow>[] = [
  { key: 'id', header: 'Transaction', className: 'whitespace-nowrap font-semibold text-ink' },
  {
    key: 'type',
    header: 'Type',
    render: (row) => (
      <span className="inline-flex items-center gap-2 text-zinc-700">
        {row.type === 'Withdrawal' ? (
          <ArrowUpRight className="size-4 text-coral" />
        ) : (
          <ArrowDownLeft className="size-4 text-moss" />
        )}
        {row.type}
      </span>
    ),
  },
  { key: 'amount', header: 'Amount', className: 'whitespace-nowrap font-semibold text-ink' },
  {
    key: 'status',
    header: 'Status',
    render: (row) => (
      <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-700">
        {row.status}
      </span>
    ),
  },
  { key: 'reference', header: 'Reference', className: 'whitespace-nowrap font-mono text-xs text-zinc-600' },
  { key: 'createdAt', header: 'Created', className: 'whitespace-nowrap text-zinc-600' },
];

export default function WalletSystem() {
  const [balance, setBalance] = useState(1000);
  const [pending, setPending] = useState(120);
  const [frozen, setFrozen] = useState(false);
  const [transactions, setTransactions] = useState(initialTransactions);

  const formattedBalance = useMemo(
    () =>
      new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: 'USD',
      }).format(balance),
    [balance],
  );

  function addTransaction(type: WalletTransactionRow['type'], amount: number, status: WalletTransactionRow['status']) {
    setTransactions((current) => [
      {
        id: `WTX-${1009 + current.length}`,
        type,
        amount: `${amount >= 0 ? '+' : '-'}$${Math.abs(amount).toFixed(2)}`,
        status,
        reference: type === 'Deposit' ? 'MANUAL-CREDIT' : 'MANUAL-DEBIT',
        createdAt: 'Just now',
      },
      ...current,
    ]);
  }

  function deposit() {
    if (frozen) {
      return;
    }

    setBalance((current) => current + 100);
    addTransaction('Deposit', 100, 'Settled');
  }

  function withdraw() {
    if (frozen) {
      return;
    }

    const amount = Math.min(50, balance);
    setBalance((current) => current - amount);
    setPending((current) => current + amount);
    addTransaction('Withdrawal', -amount, 'Pending');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-moss">Wallet system</p>
          <h1 className="mt-2 text-3xl font-bold text-ink">Wallet Overview</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={deposit} disabled={frozen}>
            <Plus className="size-4" />
            Deposit $100
          </Button>
          <Button type="button" variant="ghost" onClick={withdraw} disabled={frozen || balance <= 0}>
            <ArrowUpRight className="size-4" />
            Withdraw $50
          </Button>
          <Button type="button" variant={frozen ? 'primary' : 'danger'} onClick={() => setFrozen((value) => !value)}>
            <Ban className="size-4" />
            {frozen ? 'Unfreeze' : 'Freeze'}
          </Button>
        </div>
      </div>

      <div className="admin-stat-grid">
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Current balance</p>
          <p className="mt-2 text-3xl font-bold text-ink">{formattedBalance}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Pending withdrawal</p>
          <p className="mt-2 text-3xl font-bold text-ink">${pending.toFixed(2)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Wallet state</p>
          <p className="mt-2 text-3xl font-bold text-ink">{frozen ? 'Frozen' : 'Active'}</p>
        </Card>
      </div>

      <Card
        title="Wallet transactions"
        description="Demo wallet controls are local; production mutations go through the wallet-command Edge Function."
        noPadding
      >
        <Table
          columns={columns}
          rows={transactions}
          getRowKey={(row) => row.id}
          emptyMessage="No wallet transactions."
        />
      </Card>

      <Card className="p-5">
        <div className="flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-moss/10 text-moss">
            <WalletCards className="size-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-ink">Production flow</h2>
            <p className="mt-1 text-sm leading-6 text-zinc-600">
              Reads use RLS-protected wallet tables. Credits, debits, freezes, and wallet creation should be
              performed by the Supabase `wallet-command` Edge Function with admin/finance role checks and audit logs.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
