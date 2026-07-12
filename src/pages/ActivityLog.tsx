import { useMemo, useState } from 'react';
import { Activity, Filter, ShieldAlert } from 'lucide-react';
import Card from '../components/Card';

const events = [
  { event: 'User role changed', user: 'Jane Smith', detail: 'Viewer to Manager', time: 'Today, 11:08 AM', risk: 'Medium' },
  { event: 'Balance credit added', user: 'John Doe', detail: '$1,250.00 added to primary wallet', time: 'Today, 10:30 AM', risk: 'Low' },
  { event: 'Failed login', user: 'Unknown', detail: 'Blocked after repeated attempts', time: 'Today, 8:45 AM', risk: 'High' },
  { event: 'Settings updated', user: 'Amina Rahman', detail: 'Email notifications disabled', time: 'Yesterday', risk: 'Low' },
];

const riskClasses: Record<string, string> = {
  Low: 'bg-moss/10 text-moss',
  Medium: 'bg-plum/10 text-plum',
  High: 'bg-coral/10 text-coral',
};

export default function ActivityLog() {
  const [riskFilter, setRiskFilter] = useState<'All' | 'Low' | 'Medium' | 'High'>('All');
  const riskCycle: Array<typeof riskFilter> = ['All', 'High', 'Medium', 'Low'];
  const filteredEvents = useMemo(
    () => events.filter((event) => riskFilter === 'All' || event.risk === riskFilter),
    [riskFilter],
  );

  function cycleFilter() {
    const currentIndex = riskCycle.indexOf(riskFilter);
    setRiskFilter(riskCycle[(currentIndex + 1) % riskCycle.length]);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-coral">Audit</p>
          <h1 className="mt-2 text-3xl font-bold text-ink">Activity Log</h1>
        </div>
        <button
          type="button"
          onClick={cycleFilter}
          className="focus-ring inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-zinc-50"
        >
          <Filter className="size-4" />
          Filter: {riskFilter}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Events today</p>
          <p className="mt-2 text-3xl font-bold text-ink">24</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Security reviews</p>
          <p className="mt-2 text-3xl font-bold text-ink">3</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-zinc-500">Resolved</p>
          <p className="mt-2 text-3xl font-bold text-ink">18</p>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-lg bg-coral/10 text-coral">
              <Activity className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">Recent events</h2>
              <p className="text-sm text-zinc-500">Audit trail for user, balance, and settings changes.</p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-line">
          {filteredEvents.map((event) => (
            <div key={`${event.event}-${event.time}`} className="grid gap-4 px-5 py-4 lg:grid-cols-[1fr_160px_120px] lg:items-center">
              <div className="flex gap-3">
                <div className="mt-1 grid size-9 shrink-0 place-items-center rounded-lg bg-zinc-100 text-zinc-700">
                  <ShieldAlert className="size-4" />
                </div>
                <div>
                  <p className="font-semibold text-ink">{event.event}</p>
                  <p className="mt-1 text-sm text-zinc-600">
                    {event.user} - {event.detail}
                  </p>
                </div>
              </div>
              <p className="text-sm text-zinc-500">{event.time}</p>
              <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${riskClasses[event.risk]}`}>
                {event.risk}
              </span>
            </div>
          ))}
          {filteredEvents.length === 0 ? (
            <div className="px-5 py-6 text-sm text-zinc-500">No events match this filter.</div>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
