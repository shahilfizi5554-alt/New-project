import { useState, type FormEvent } from 'react';
import { Bell, Moon, Save } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';

export default function Settings() {
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavedAt(new Date().toLocaleTimeString());
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-coral">Configuration</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">Settings</h1>
      </div>

      <Card className="p-5">
        {savedAt ? (
          <p className="mb-4 rounded-lg border border-line bg-moss/10 px-4 py-3 text-sm font-semibold text-moss">
            Settings saved at {savedAt}.
          </p>
        ) : null}

        <form className="space-y-6" onSubmit={saveSettings}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Username</span>
              <input
                type="text"
                className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-coral/30"
                defaultValue="john_doe"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Email</span>
              <input
                type="email"
                className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-coral/30"
                defaultValue="john@example.com"
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Language</span>
              <select className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-coral/30">
                <option>English</option>
                <option>Malayalam</option>
                <option>Hindi</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Password</span>
              <input
                type="password"
                className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-coral/30"
                placeholder="Update password"
              />
            </label>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <label className="flex items-center gap-3 rounded-lg border border-line bg-white p-4">
              <input type="checkbox" className="size-4 rounded border-line text-moss" defaultChecked />
              <Bell className="size-5 text-moss" />
              <span className="text-sm font-medium text-ink">Email notifications</span>
            </label>
            <label className="flex items-center gap-3 rounded-lg border border-line bg-white p-4">
              <input
                type="checkbox"
                className="size-4 rounded border-line text-plum"
                checked={darkMode}
                onChange={(event) => setDarkMode(event.target.checked)}
              />
              <Moon className="size-5 text-plum" />
              <span className="text-sm font-medium text-ink">
                Dark mode {darkMode ? 'enabled' : 'disabled'}
              </span>
            </label>
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="secondary">
              <Save className="size-4" />
              Save changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
