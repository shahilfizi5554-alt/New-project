import { lazy, Suspense, useState } from 'react';
import { Download, PieChart } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import { downloadCsvFile } from '../utils/downloadCsv';

const RevenueChart = lazy(() => import('../components/RevenueChart'));

const reports = [
  ['Revenue report', 'Deposits, withdrawals, profit, monthly trend'],
  ['Agent report', 'Downline users, commission, performance'],
  ['Game report', 'RTP, live bets, variance, round status'],
  ['Audit report', 'Admin actions, API keys, permission changes'],
];

export default function Reports() {
  const [notice, setNotice] = useState('Report exports are ready.');

  function exportReportPack() {
    downloadCsvFile(
      `report-pack-${new Date().toISOString().slice(0, 10)}.csv`,
      ['report', 'detail'],
      reports,
    );
    setNotice('Report pack export downloaded.');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-coral">Analytics</p>
          <h1 className="mt-2 text-3xl font-bold text-ink">Reports</h1>
        </div>
        <Button type="button" variant="ghost" onClick={exportReportPack}>
          <Download className="size-4" />
          Export pack
        </Button>
      </div>
      <p className="rounded-lg border border-line bg-white px-4 py-3 text-sm font-medium text-zinc-700">
        {notice}
      </p>
      <Card className="p-5">
        <h2 className="text-lg font-semibold text-ink">Revenue analytics</h2>
        <Suspense fallback={<div className="grid h-[300px] place-items-center text-sm text-zinc-500">Loading chart...</div>}>
          <RevenueChart />
        </Suspense>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        {reports.map(([name, detail]) => (
          <Card key={name} className="p-5">
            <div className="flex items-start gap-3">
              <div className="grid size-10 place-items-center rounded-lg bg-coral/10 text-coral">
                <PieChart className="size-5" />
              </div>
              <div>
                <h2 className="font-semibold text-ink">{name}</h2>
                <p className="mt-1 text-sm text-zinc-500">{detail}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
