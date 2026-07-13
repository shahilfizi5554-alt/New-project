import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  RefreshCw,
  ShieldCheck,
  WalletCards,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import type { AuthUser } from '../services/auth';
import {
  createDepositRequest,
  createWithdrawalRequest,
  fallbackDepositGateways,
  fallbackWithdrawalGateways,
  getDepositGateways,
  getWithdrawalGateways,
  getPlayerWalletData,
  type PlayerDepositGateway,
  type PlayerWalletData,
} from '../services/player-wallet';

type PlayerWalletProps = {
  user: AuthUser | null;
};

type WalletMode = 'deposit' | 'withdraw';

export default function PlayerWallet({ user }: PlayerWalletProps) {
  const [walletData, setWalletData] = useState<PlayerWalletData | null>(null);
  const [gateways, setGateways] = useState<PlayerDepositGateway[]>(fallbackDepositGateways);
  const [withdrawalGateways, setWithdrawalGateways] = useState<PlayerDepositGateway[]>(fallbackWithdrawalGateways);
  const [gatewaySource, setGatewaySource] = useState<'live' | 'fallback'>('fallback');
  const [selectedGatewayId, setSelectedGatewayId] = useState(fallbackDepositGateways[0].id);
  const [mode, setMode] = useState<WalletMode>('deposit');
  const [depositAmount, setDepositAmount] = useState(String(fallbackDepositGateways[0].scopeAmounts[0]));
  const [depositReference, setDepositReference] = useState('');
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [payoutMethod, setPayoutMethod] = useState(fallbackWithdrawalGateways[0].name);
  const [payoutReference, setPayoutReference] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('Wallet is ready.');
  const [error, setError] = useState<string | null>(null);

  const selectedGateway =
    gateways.find((gateway) => gateway.id === selectedGatewayId) ?? gateways[0] ?? fallbackDepositGateways[0];
  const primaryWallet = walletData?.balances.find((wallet) => wallet.wallet_name === 'Primary wallet');
  const availableBalance = Number(primaryWallet?.available_balance ?? 0);
  const pendingBalance = Number(primaryWallet?.pending_balance ?? 0);
  const walletCurrency = primaryWallet?.currency ?? 'USD';

  const loadWallet = useCallback(async () => {
    if (!user) {
      setWalletData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [nextWalletData, nextGateways, nextWithdrawalGateways] = await Promise.all([
        getPlayerWalletData(user.id),
        getDepositGateways().catch(() => fallbackDepositGateways),
        getWithdrawalGateways().catch(() => fallbackWithdrawalGateways),
      ]);

      setWalletData(nextWalletData);
      setGateways(nextGateways.length > 0 ? nextGateways : fallbackDepositGateways);
      setWithdrawalGateways(
        nextWithdrawalGateways.length > 0 ? nextWithdrawalGateways : fallbackWithdrawalGateways,
      );
      setGatewaySource(
        nextGateways.length > 0 &&
          nextGateways !== fallbackDepositGateways &&
          nextWithdrawalGateways !== fallbackWithdrawalGateways
          ? 'live'
          : 'fallback',
      );

      const firstGateway = nextGateways[0] ?? fallbackDepositGateways[0];
      const firstWithdrawalGateway = nextWithdrawalGateways[0] ?? fallbackWithdrawalGateways[0];
      setSelectedGatewayId(firstGateway.id);
      setDepositAmount(String(firstGateway.scopeAmounts[0] ?? firstGateway.minPrice));
      setPayoutMethod(firstWithdrawalGateway.name);
      setNotice('Wallet synced.');
    } catch (walletError) {
      setError(walletError instanceof Error ? walletError.message : 'Unable to load wallet.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadWallet();
  }, [loadWallet]);

  const history = useMemo(() => {
    const deposits =
      walletData?.deposits.map((deposit) => ({
        id: deposit.id,
        type: 'Deposit',
        amount: Number(deposit.amount),
        currency: deposit.currency,
        status: titleCase(deposit.status),
        detail: deposit.provider_reference || deposit.provider,
        createdAt: deposit.created_at,
      })) ?? [];

    const withdrawals =
      walletData?.withdrawals.map((withdrawal) => ({
        id: withdrawal.id,
        type: 'Withdrawal',
        amount: -Number(withdrawal.amount),
        currency: withdrawal.currency,
        status: titleCase(withdrawal.status),
        detail: withdrawal.payout_reference || withdrawal.payout_method,
        createdAt: withdrawal.created_at,
      })) ?? [];

    const transactions =
      walletData?.transactions.map((transaction) => ({
        id: transaction.id,
        type: titleCase(transaction.transaction_type),
        amount:
          transaction.transaction_type === 'debit' ? -Number(transaction.amount) : Number(transaction.amount),
        currency: walletCurrency,
        status: titleCase(transaction.status),
        detail: transaction.description || 'Wallet movement',
        createdAt: transaction.created_at,
      })) ?? [];

    return [...deposits, ...withdrawals, ...transactions].sort(
      (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
    );
  }, [walletCurrency, walletData]);

  async function submitDeposit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !selectedGateway) return;

    const amount = Number(depositAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter a valid deposit amount.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const request = await createDepositRequest({
        userId: user.id,
        amount,
        gateway: selectedGateway,
        reference: depositReference,
      });

      setDepositReference('');
      setNotice(`Deposit request ${request.id.slice(0, 8)} submitted for review.`);
      await loadWallet();
    } catch (depositError) {
      setError(depositError instanceof Error ? depositError.message : 'Unable to submit deposit.');
    } finally {
      setSubmitting(false);
    }
  }

  async function submitWithdrawal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;

    const amount = Number(withdrawalAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter a valid withdrawal amount.');
      return;
    }

    if (amount > availableBalance) {
      setError('Withdrawal amount is higher than available balance.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const request = await createWithdrawalRequest({
        userId: user.id,
        amount,
        currency: walletCurrency,
        payoutMethod,
        payoutReference,
      });

      setWithdrawalAmount('');
      setPayoutReference('');
      setNotice(`Withdrawal request ${request.id.slice(0, 8)} submitted for review.`);
      await loadWallet();
    } catch (withdrawalError) {
      setError(withdrawalError instanceof Error ? withdrawalError.message : 'Unable to submit withdrawal.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f3f4f0]">
        <PlayerHeader user={user} />
        <main className="mx-auto max-w-2xl px-4 py-16 text-center">
          <WalletCards className="mx-auto size-10 text-zinc-400" />
          <h1 className="mt-5 text-3xl font-bold">Sign in to view wallet</h1>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f3f4f0] text-[#18181b]">
      <PlayerHeader user={user} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase text-[#2f6f4e]">Player wallet</p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Balance & payments</h1>
          </div>
          <Button type="button" variant="ghost" onClick={() => void loadWallet()} disabled={loading}>
            <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <SummaryCard
            icon={WalletCards}
            label="Available balance"
            value={formatMoney(availableBalance, walletCurrency)}
            detail={primaryWallet ? 'Primary wallet' : 'No funded wallet yet'}
          />
          <SummaryCard
            icon={ArrowUpRight}
            label="Pending balance"
            value={formatMoney(pendingBalance, walletCurrency)}
            detail="Withdrawals under review"
          />
          <SummaryCard
            icon={ShieldCheck}
            label="Payment gateways"
            value={String(gateways.length + withdrawalGateways.length)}
            detail={gatewaySource === 'live' ? 'Live admin settings' : 'Preview settings'}
          />
        </div>

        <div className="mt-4 min-h-12 rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-700">
          {error ? (
            <span className="flex items-start gap-2 text-red-700">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              {error}
            </span>
          ) : (
            <span className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#2f6f4e]" />
              {notice}
            </span>
          )}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <section className="rounded-lg border border-zinc-200 bg-white shadow-[0_12px_32px_rgba(24,24,27,0.06)]">
            <div className="border-b border-zinc-200 p-5">
              <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-50 p-1">
                {(['deposit', 'withdraw'] as WalletMode[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setMode(item)}
                    className={`focus-ring min-h-10 rounded-md px-4 text-sm font-bold capitalize ${
                      mode === item ? 'bg-[#18181b] text-white shadow-sm' : 'text-zinc-600 hover:text-[#18181b]'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {mode === 'deposit' ? (
              <form onSubmit={submitDeposit} className="p-5">
                <h2 className="text-xl font-bold">Add funds</h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {gateways.map((gateway) => (
                    <button
                      key={gateway.id}
                      type="button"
                      onClick={() => {
                        setSelectedGatewayId(gateway.id);
                        setDepositAmount(String(gateway.scopeAmounts[0] ?? gateway.minPrice));
                      }}
                      className={`focus-ring rounded-lg border p-4 text-left ${
                        selectedGateway.id === gateway.id
                          ? 'border-[#2f6f4e] bg-[#2f6f4e]/5'
                          : 'border-zinc-200 bg-white hover:border-[#2f6f4e]'
                      }`}
                    >
                      <span className="flex items-center gap-2 font-bold">
                        <CreditCard className="size-4 text-[#2f6f4e]" />
                        {gateway.name}
                      </span>
                      <span className="mt-2 block text-sm text-zinc-500">
                        {gateway.currency} {gateway.minPrice} - {gateway.maxPrice}
                      </span>
                      {gateway.bonus > 0 ? (
                        <span className="mt-3 inline-flex rounded-full bg-[#f0b44d]/15 px-2.5 py-1 text-xs font-bold text-[#8a5b00]">
                          {gateway.bonus}% bonus
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>

                <div className="mt-5">
                  <label className="text-sm font-semibold text-zinc-700" htmlFor="deposit-amount">
                    Deposit amount
                  </label>
                  <input
                    id="deposit-amount"
                    type="number"
                    min={selectedGateway.minPrice}
                    max={selectedGateway.maxPrice}
                    value={depositAmount}
                    onChange={(event) => setDepositAmount(event.target.value)}
                    className="mt-2 w-full rounded-lg border border-zinc-200 bg-white px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-[#2f6f4e]/30"
                    required
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedGateway.scopeAmounts.map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => setDepositAmount(String(amount))}
                        className="focus-ring min-h-9 rounded-lg border border-zinc-200 px-3 text-sm font-semibold hover:border-[#2f6f4e] hover:bg-[#2f6f4e]/5"
                      >
                        {selectedGateway.currency} {amount}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="mt-5 block">
                  <span className="text-sm font-semibold text-zinc-700">Payment reference</span>
                  <input
                    type="text"
                    value={depositReference}
                    onChange={(event) => setDepositReference(event.target.value)}
                    className="mt-2 w-full rounded-lg border border-zinc-200 bg-white px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-[#2f6f4e]/30"
                    placeholder="UPI UTR or transaction hash"
                  />
                </label>

                <Button type="submit" className="mt-6 w-full" disabled={submitting || loading}>
                  <ArrowDownLeft className="size-4" />
                  {submitting ? 'Submitting' : 'Submit deposit request'}
                </Button>
              </form>
            ) : (
              <form onSubmit={submitWithdrawal} className="p-5">
                <h2 className="text-xl font-bold">Request withdrawal</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label>
                    <span className="text-sm font-semibold text-zinc-700">Amount</span>
                    <input
                      type="number"
                      min="1"
                      max={availableBalance || undefined}
                      value={withdrawalAmount}
                      onChange={(event) => setWithdrawalAmount(event.target.value)}
                      className="mt-2 w-full rounded-lg border border-zinc-200 bg-white px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-[#2f6f4e]/30"
                      required
                    />
                  </label>
                  <label>
                    <span className="text-sm font-semibold text-zinc-700">Method</span>
                    <select
                      value={payoutMethod}
                      onChange={(event) => setPayoutMethod(event.target.value)}
                      className="mt-2 w-full rounded-lg border border-zinc-200 bg-white px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-[#2f6f4e]/30"
                    >
                      {withdrawalGateways.map((gateway) => (
                        <option key={gateway.id} value={gateway.name}>
                          {gateway.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {withdrawalGateways.map((gateway) => (
                    <button
                      key={gateway.id}
                      type="button"
                      onClick={() => {
                        setPayoutMethod(gateway.name);
                        setWithdrawalAmount(String(gateway.scopeAmounts[0] ?? gateway.minPrice));
                      }}
                      className={`focus-ring rounded-lg border p-3 text-left ${
                        payoutMethod === gateway.name
                          ? 'border-[#2f6f4e] bg-[#2f6f4e]/5'
                          : 'border-zinc-200 bg-white hover:border-[#2f6f4e]'
                      }`}
                    >
                      <span className="block text-sm font-bold">{gateway.name}</span>
                      <span className="mt-1 block text-xs text-zinc-500">
                        {gateway.currency} {gateway.minPrice} - {gateway.maxPrice}
                      </span>
                    </button>
                  ))}
                </div>

                <label className="mt-5 block">
                  <span className="text-sm font-semibold text-zinc-700">Payout reference</span>
                  <input
                    type="text"
                    value={payoutReference}
                    onChange={(event) => setPayoutReference(event.target.value)}
                    className="mt-2 w-full rounded-lg border border-zinc-200 bg-white px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-[#2f6f4e]/30"
                    placeholder="UPI ID, bank account, or wallet address"
                    required
                  />
                </label>

                <Button
                  type="submit"
                  variant="secondary"
                  className="mt-6 w-full"
                  disabled={submitting || loading || availableBalance <= 0}
                >
                  <ArrowUpRight className="size-4" />
                  {submitting ? 'Submitting' : 'Submit withdrawal request'}
                </Button>
              </form>
            )}
          </section>

          <aside className="space-y-4">
            <section className="rounded-lg border border-zinc-200 bg-white p-5">
              <h2 className="font-bold">Account</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <Detail label="User" value={user.username || user.email} />
                <Detail label="Wallet" value={primaryWallet?.wallet_name ?? 'Pending setup'} />
                <Detail label="Currency" value={walletCurrency} />
              </dl>
            </section>

            <section className="rounded-lg border border-zinc-200 bg-white p-5">
              <h2 className="font-bold">Recent payment requests</h2>
              <div className="mt-4 space-y-3">
                {[...(walletData?.deposits ?? []), ...(walletData?.withdrawals ?? [])]
                  .sort((left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime())
                  .slice(0, 4)
                  .map((request) => (
                    <div key={request.id} className="border-b border-zinc-100 pb-3 text-sm last:border-0 last:pb-0">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-semibold">{formatMoney(Number(request.amount), request.currency)}</span>
                        <StatusBadge status={request.status} />
                      </div>
                      <p className="mt-1 text-xs text-zinc-500">{formatDate(request.created_at)}</p>
                    </div>
                  ))}
                {(walletData?.deposits.length ?? 0) + (walletData?.withdrawals.length ?? 0) === 0 ? (
                  <p className="text-sm text-zinc-500">No requests yet.</p>
                ) : null}
              </div>
            </section>
          </aside>
        </div>

        <section className="mt-6 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-[0_12px_32px_rgba(24,24,27,0.06)]">
          <div className="border-b border-zinc-200 px-5 py-4">
            <h2 className="text-lg font-bold">Wallet history</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase text-zinc-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Type</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Reference</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {history.length > 0 ? (
                  history.map((item) => (
                    <tr key={`${item.type}-${item.id}`}>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold">{item.type}</td>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold">
                        {formatMoney(item.amount, item.currency)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="max-w-[18rem] truncate px-5 py-4 text-zinc-600">{item.detail}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-zinc-600">{formatDate(item.createdAt)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-5 py-7 text-center text-sm text-zinc-500" colSpan={5}>
                      No wallet history yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-[0_12px_32px_rgba(24,24,27,0.06)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500">{label}</p>
          <p className="mt-2 break-words text-2xl font-bold">{value}</p>
        </div>
        <div className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#2f6f4e]/10 text-[#2f6f4e]">
          <Icon className="size-5" />
        </div>
      </div>
      <p className="mt-4 text-sm font-medium text-zinc-600">{detail}</p>
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-zinc-500">{label}</dt>
      <dd className="max-w-[14rem] truncate font-semibold">{value}</dd>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const className =
    normalized === 'approved' || normalized === 'settled' || normalized === 'paid'
      ? 'bg-[#2f6f4e]/10 text-[#2f6f4e]'
      : normalized === 'rejected' || normalized === 'expired'
        ? 'bg-[#d95f45]/10 text-[#c94f37]'
        : 'bg-[#f0b44d]/15 text-[#8a5b00]';

  return <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${className}`}>{status}</span>;
}

function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'USDT' ? 4 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(currency === 'USDT' ? 4 : 2)}`;
  }
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'N/A';
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function titleCase(value: string) {
  return value
    .split('_')
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(' ');
}

function PlayerHeader({ user }: { user: AuthUser | null }) {
  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/player/wallet" className="min-w-0">
          <p className="truncate text-lg font-bold text-[#18181b]">MyApp</p>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#2f6f4e]">Player wallet</p>
        </Link>
        <div className="flex min-w-0 items-center gap-3">
          {user ? (
            <p className="hidden min-w-0 truncate text-right text-sm font-semibold text-zinc-700 sm:block">
              {user.username || user.email}
            </p>
          ) : null}
          <Link to="/login">
            <Button type="button" variant="ghost">
              Login
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
