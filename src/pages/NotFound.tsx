import { Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';

export default function NotFound() {
  return (
    <main className="grid min-h-[70vh] place-items-center px-4 py-8 text-center">
      <div className="max-w-md">
        <p className="text-sm font-semibold uppercase tracking-wide text-coral">404</p>
        <h1 className="mt-2 text-4xl font-bold text-ink">Page not found</h1>
        <p className="mt-3 text-zinc-600">The page you are looking for does not exist.</p>
        <Link to="/admin/dashboard" className="mt-6 inline-flex">
          <Button type="button">
            <Home className="size-4" />
            Go home
          </Button>
        </Link>
      </div>
    </main>
  );
}
