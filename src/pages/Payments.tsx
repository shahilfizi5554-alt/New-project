import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import { isSupabaseConfigured } from '../lib/supabase';
import { adminApi, type DepositRecord, type WithdrawalRecord } from '../services/admin-api';

type PaymentType = 'Deposit' | 'Withdraw';

type PaymentRow = {
  id: string;
  userId: string;
  type: PaymentType;
  amount: number;
  currency: string;
  status: 'Approved' | 'Pending' | 'Rejected' | 'Expired' | 'Paid' | 'Held';
  reference: string;
  createdAt: string;
  riskScore?: number;
};

const demoRequests: PaymentRow[] = [
  {
    id: 'DEP-2044',
    userId: 'Jane Smith',
    type: 'Deposit',
    amount: 1250,
    currency: 'USD',
    status: 'Approved',
    reference: 'UPI-83921',
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  },
  {
    id: 'WDR-1182',
    userId: 'John Doe',
    type: 'Withdraw',
    amount: 420,
    currency: 'USD',
    status: 'Pending',
    reference: 'BANK-53110',
    createdAt: new Date(Date.now() - 38 * 60 * 1000).toISOString(),
    riskScore: 44,
  },
  {
    id: 'DEP-2043',
    userId: 'Ravi Kumar',
    type: 'Deposit',
    amount: 500,
    currency: 'USD',
    status: 'Approved',
    reference: 'CARD-10042',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'WDR-1181',
    userId: 'Amina Rahman',
    type: 'Withdraw',
    amount: 240,
    currency: 'USD',
    status: 'Rejected',
    reference: 'BANK-88211',
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    riskScore: 81,
  },
];

const statusMeta = {
  Approved: { icon: CheckCircle2, className: 'bg-moss/10 text-moss' },
  Pending: { icon: Clock, className: 'bg-amber-100 text-amber-800' },
  Rejected: { icon: XCircle, className: 'bg-coral/10 text-coral' },
  Expired: { icon: AlertTriangle, className: 'bg-zinc-100 text-zinc-700' },
  Paid: { icon: CheckCircle2, className: 'bg-moss/10 text-moss' },
  Held: { icon: AlertTriangle, className: 'bg-plum/10 text-plum' },
} satisfies Record<PaymentRow['status'], { icon: typeof CheckCircle2; className: string }>;

function titleStatus(status: string): PaymentRow['status'] {
  const normalized = status.toLowerCase();

  if (normalized === 'approved') return 'Approved';
  if (normalized === 'rejected') return 'Rejected';
  if (normalized === 'expired') return 'Expired';
  if (normalized === 'paid') return 'Paid';
  if (normalized === 'held') return 'Held';

  return 'Pending';
}

function fromDeposit(record: DepositRecord): PaymentRow {
  return {
    id: record.id,
    userId: record.user_id,
    type: 'Deposit',
    amount: Number(record.amount),
    currency: record.currency,
    status: titleStatus(record.status),
    reference: record.provider_reference ?? record.provider,
    createdAt: record.created_at,
  };
}

function fromWithdrawal(record: WithdrawalRecord): PaymentRow {
  return {
    id: record.id,
    userId: record.user_id,
    type: 'Withdraw',
    amount: Number(record.amount),
    currency: record.currency,
    status: titleStatus(record.status),
    reference: record.payout_reference ?? record.payout_method,
    createdAt: record.created_at,
    riskScore: record.risk_score,
  };
}

function formatCurrency(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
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

function formatCurrencyGroups(rows: PaymentRow[], type: PaymentType) {
  const totals = rows
    .filter((row) => row.type === type)
    .reduce<Record<string, number>>((summary, row) => {
      summary[row.currency] = (summary[row.currency] ?? 0) + row.amount;
      return summary;
    }, {});

  const entries = Object.entries(totals);

  if (entries.length === 0) {
    return formatCurrency(0, 'USD');
  }

  return entries.map(([currency, amount]) => formatCurrency(amount, currency)).join(' / ');
}

function downloadCsv(rows: PaymentRow[]) {
  const header = ['id', 'user_id', 'type', 'amount', 'currency', 'status', 'reference', 'risk_score', 'created_at'];
  const lines = rows.map((row) =>
    [
      row.id,
      row.userId,
      row.type,
      String(row.amount),
      row.currency,
      row.status,
      row.reference,
      row.riskScore?.toString() ?? '',
      row.createdAt,
    ]
      .map((value) => `"${value.replace(/"/g, '""')}"`)
      .join(','),
  );
  const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `payment-requests-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function Payments() {
  const [requests, setRequests] = useState<PaymentRow[]>(demoRequests);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState(isSupabaseConfigured ? 'Live' : 'Demo');
  const [checkedAt, setCheckedAt] = useState(new Date().toISOString());

  const loadPayments = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setRequests(demoRequests);
      setSource('Demo');
      setCheckedAt(new Date().toISOString());
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [deposits, withdrawals] = await Promise.all([
        adminApi.getDeposits(),
        adminApi.getWithdrawals(),
      ]);
      const rows = [...deposits.map(fromDeposit), ...withdrawals.map(fromWithdrawal)].sort(
        (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
      );

      setRequests(rows);
      setSource('Live');
      setCheckedAt(new Date().toISOString());
    } catch (paymentError) {
      setRequests([]);
      setSource('Live');
      setError(paymentError instanceof Error ? paymentError.message : 'Unable to load payment requests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  const totals = useMemo(() => {
    const depositTotal = formatCurrencyGroups(requests, 'Deposit');
    const withdrawalTotal = formatCurrencyGroups(requests, 'Withdraw');
    const pendingReview = requests.filter((request) => request.status === 'Pending' || request.status === 'Held').length;

    return { depositTotal, withdrawalTotal, pendingReview };
  }, [requests]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-moss">Payment system</p>
          <h1 className="mt-2 text-3xl font-bold text-ink">Deposits & Withdrawals</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="ghost" onClick={() => void loadPayments()} disabled={loading}>
            <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Loading' : 'Refresh'}
          </Button>
          <Button type="button" variant="ghost" onClick={() => downloadCsv(requests)} disabled={requests.length === 0}>
            <Download className="size-4" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Total deposits</p>
          <p className="mt-2 break-words text-2xl font-bold text-ink">{totals.depositTotal}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Total withdrawals</p>
          <p className="mt-2 break-words text-2xl font-bold text-ink">{totals.withdrawalTotal}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Pending review</p>
          <p className="mt-2 text-3xl font-bold text-ink">{totals.pendingReview}</p>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-zinc-500">Webhook signature</p>
              <p className="mt-2 text-xl font-bold text-ink">Required</p>
            </div>
            <ShieldCheck className="size-5 text-moss" />
          </div>
          <p className="mt-3 text-sm font-medium text-zinc-600">Provider callbacks require `x-webhook-signature`.</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-zinc-500">Status allowlist</p>
              <p className="mt-2 text-xl font-bold text-ink">Enabled</p>
            </div>
            <CheckCircle2 className="size-5 text-moss" />
          </div>
          <p className="mt-3 text-sm font-medium text-zinc-600">Deposit and withdrawal states are validated.</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-zinc-500">Audit trail</p>
              <p className="mt-2 text-xl font-bold text-ink">Webhook logged</p>
            </div>
            <ReceiptText className="size-5 text-plum" />
          </div>
          <p className="mt-3 text-sm font-medium text-zinc-600">Accepted callbacks create payment audit records.</p>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-lg bg-moss/10 text-moss">
              <CreditCard className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">Payment requests</h2>
              <p className="text-sm text-zinc-500">
                {source} data - last checked {formatDate(checkedAt)}
              </p>
            </div>
          </div>
          {error ? (
            <span className="rounded-lg bg-coral/10 px-3 py-2 text-sm font-medium text-coral">{error}</span>
          ) : null}
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-5 py-3 font-semibold">ID</th>
                <th className="px-5 py-3 font-semibold">User</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Reference</th>
                <th className="px-5 py-3 font-semibold">Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {requests.length > 0 ? (
                requests.map((request) => {
                  const Icon = statusMeta[request.status].icon;

                  return (
                    <tr key={`${request.type}-${request.id}`}>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">{request.id}</td>
                      <td className="max-w-[14rem] truncate px-5 py-4 font-mono text-xs text-zinc-600">{request.userId}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-zinc-700">{request.type}</td>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">
                        {formatCurrency(request.amount, request.currency)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${statusMeta[request.status].className}`}
                        >
                          <Icon className="size-3.5" />
                          {request.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-zinc-600">{request.reference}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-zinc-600">
                        {typeof request.riskScore === 'number' ? request.riskScore : 'N/A'}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td className="px-5 py-6 text-center text-sm text-zinc-500" colSpan={7}>
                    No payment requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
