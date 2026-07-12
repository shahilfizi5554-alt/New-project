import { useState } from 'react';
import { Gift, Plus } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';

type GiftCodeRow = [string, string, string, string, string];

const initialGiftCodes: GiftCodeRow[] = [
  ['WELCOME100', '$100', '1,000', '812', 'Active'],
  ['VIPBOOST', '$250', '200', '94', 'Active'],
  ['CASHBACK25', '$25', '5,000', '3,420', 'Paused'],
];

export default function GiftCodes() {
  const [giftCodes, setGiftCodes] = useState(initialGiftCodes);
  const [notice, setNotice] = useState('Campaign code controls are ready.');

  function createCode() {
    const nextCode: GiftCodeRow = [`BONUS${100 + giftCodes.length}`, '$50', '500', '0', 'Active'];

    setGiftCodes((currentCodes) => [nextCode, ...currentCodes]);
    setNotice(`${nextCode[0]} created and activated.`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-plum">Reward system</p>
          <h1 className="mt-2 text-3xl font-bold text-ink">Gift Codes</h1>
        </div>
        <Button type="button" onClick={createCode}>
          <Plus className="size-4" />
          Create code
        </Button>
      </div>
      <p className="rounded-lg border border-line bg-white px-4 py-3 text-sm font-medium text-zinc-700">
        {notice}
      </p>
      <Card className="overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-lg bg-plum/10 text-plum">
              <Gift className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">Campaign codes</h2>
              <p className="text-sm text-zinc-500">Usage limits, redemption count, and active state.</p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Code</th>
                <th className="px-5 py-3 font-semibold">Value</th>
                <th className="px-5 py-3 font-semibold">Limit</th>
                <th className="px-5 py-3 font-semibold">Redeemed</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {giftCodes.map(([code, value, limit, redeemed, status]) => (
                <tr key={code}>
                  <td className="whitespace-nowrap px-5 py-4 font-mono text-sm font-semibold text-ink">{code}</td>
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">{value}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-zinc-700">{limit}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-zinc-700">{redeemed}</td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-700">{status}</span>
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
