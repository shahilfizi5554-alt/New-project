import { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, CreditCard, Download, Plus, WalletCards } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import { downloadCsvFile } from '../utils/downloadCsv';

type TransactionRow = {
  id: string;
  user: string;
  type: 'Credit' | 'Debit' | 'Adjustment';
  amount: number;
  status: 'Settled' | 'Pending' | 'Review';
  date: string;
};

const initialTransactions: TransactionRow[] = [
  { id: 'TX-1042', user: 'Jane Smith', type: 'Credit', amount: 1250, status: 'Settled', date: 'Today, 10:30 AM' },
  { id: 'TX-1041', user: 'John Doe', type: 'Debit', amount: -320, status: 'Settled', date: 'Today, 9:15 AM' },
  { id: 'TX-1040', user: 'Ravi Kumar', type: 'Credit', amount: 500, status: 'Pending', date: 'Yesterday' },
  { id: 'TX-1039', user: 'Amina Rahman', type: 'Adjustment', amount: 40, status: 'Review', date: '2 days ago' },
];

const wallets = [
  { name: 'Primary wallet', owner: 'Finance team', balance: '$18,420.50', limit: '$50,000' },
  { name: 'User credits', owner: 'Operations', balance: '$3,220.00', limit: '$15,000' },
  { name: 'Pending payouts', owner: 'Payments', balance: '$4,820.00', limit: '$20,000' },
];

export default function Balances() {
  const [availableBalance, setAvailableBalance] = useState(21640.5);
  const [totalCredits, setTotalCredits] = useState(48300.75);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [notice, setNotice] = useState('Balance controls are ready.');

  const balanceSummary = useMemo(
    () => [
      {
        label: 'Available balance',
        value: formatCurrency(availableBalance),
        detail: 'Ready for payout',
        tone: 'text-moss bg-moss/10',
      },
      { label: 'Pending balance', value: '$4,820.00', detail: 'Awaiting clearance', tone: 'text-plum bg-plum/10' },
      {
        label: 'Total credits',
        value: formatCurrency(totalCredits),
        detail: '+12.4% this month',
        tone: 'text-coral bg-coral/10',
      },
    ],
    [availableBalance, totalCredits],
  );

  function formatTransactionAmount(amount: number) {
    return `${amount >= 0 ? '+' : '-'}${formatCurrency(Math.abs(amount))}`;
  }

  function addCredit() {
    const nextTransaction: TransactionRow = {
      id: `TX-${1043 + transactions.length}`,
      user: 'Manual credit',
      type: 'Credit',
      amount: 100,
      status: 'Settled',
      date: 'Just now',
    };

    setAvailableBalance((current) => current + 100);
    setTotalCredits((current) => current + 100);
    setTransactions((current) => [nextTransaction, ...current]);
    setNotice('Manual $100 credit added to available balance.');
  }

  function exportTransactions() {
    downloadCsvFile(
      `balance-transactions-${new Date().toISOString().slice(0, 10)}.csv`,
      ['id', 'user', 'type', 'amount', 'status', 'date'],
      transactions.map((transaction) => [
        transaction.id,
        transaction.user,
        transaction.type,
        transaction.amount,
        transaction.status,
        transaction.date,
      ]),
    );
    setNotice('Balance transaction export downloaded.');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-plum">Finance</p>
          <h1 className="mt-2 text-3xl font-bold text-ink">Balances</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="ghost" onClick={exportTransactions}>
            <Download className="size-4" />
            Export
          </Button>
          <Button type="button" onClick={addCredit}>
            <Plus className="size-4" />
            Add credit
          </Button>
        </div>
      </div>

      <p className="rounded-lg border border-line bg-white px-4 py-3 text-sm font-medium text-zinc-700">
        {notice}
      </p>

      <div className="grid gap-4 lg:grid-cols-3">
        {balanceSummary.map((item) => (
          <Card key={item.label} className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-zinc-500">{item.label}</p>
                <p className="mt-2 text-3xl font-bold text-ink">{item.value}</p>
              </div>
              <div className={`grid size-11 place-items-center rounded-lg ${item.tone}`}>
                <WalletCards className="size-5" />
              </div>
            </div>
            <p className="mt-4 text-sm font-medium text-zinc-600">{item.detail}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.9fr]">
        <Card className="overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-lg font-semibold text-ink">Transactions</h2>
            <p className="text-sm text-zinc-500">Credits, debits, adjustments, and payout movement.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Transaction</th>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Type</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">{transaction.id}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-zinc-700">{transaction.user}</td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="inline-flex items-center gap-1 text-zinc-700">
                        {transaction.type === 'Debit' ? (
                          <ArrowUpRight className="size-4 text-coral" />
                        ) : (
                          <ArrowDownLeft className="size-4 text-moss" />
                        )}
                        {transaction.type}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">
                      {formatTransactionAmount(transaction.amount)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-700">
                        {transaction.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-zinc-600">{transaction.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-lg bg-plum/10 text-plum">
              <CreditCard className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">Wallets</h2>
              <p className="text-sm text-zinc-500">Balance groups by account owner.</p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {wallets.map((wallet) => (
              <div key={wallet.name} className="rounded-lg border border-line bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{wallet.name}</p>
                    <p className="mt-1 text-sm text-zinc-500">{wallet.owner}</p>
                  </div>
                  <p className="font-bold text-ink">{wallet.balance}</p>
                </div>
                <div className="mt-3 h-2 rounded-full bg-zinc-100">
                  <div className="h-2 w-2/3 rounded-full bg-plum" />
                </div>
                <p className="mt-2 text-xs text-zinc-500">Limit {wallet.limit}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}
