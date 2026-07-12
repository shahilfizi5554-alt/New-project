import { useState } from 'react';
import { LogIn, LogOut, Menu, Search } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import Button from './Button';
import { appRoutes } from '../routes';
import type { AuthUser } from '../services/auth';

type NavbarProps = {
  isAuthenticated: boolean;
  user: AuthUser | null;
  onLogout: () => Promise<void>;
};

export default function Navbar({ isAuthenticated, user, onLogout }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3 md:hidden">
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label="Open navigation"
            onClick={() => setMobileOpen((open) => !open)}
            className="focus-ring inline-flex size-10 items-center justify-center rounded-lg border border-line bg-white text-ink"
          >
            <Menu className="size-5" />
          </button>
          <Link to="/admin/dashboard" className="truncate text-lg font-bold">
            MyApp
          </Link>
        </div>

        <div className="hidden min-w-0 flex-1 items-center gap-2 overflow-x-auto md:flex">
          {appRoutes.map((route) => {
            const Icon = route.icon;
            return (
              <NavLink
                key={route.path}
                to={route.path}
                className={({ isActive }) =>
                  `focus-ring inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive ? 'bg-moss text-white' : 'text-zinc-600 hover:bg-zinc-100 hover:text-ink'
                  }`
                }
              >
                <Icon className="size-4" />
                {route.label}
              </NavLink>
            );
          })}
        </div>

        <div className="flex min-w-0 items-center gap-3">
          <div className="hidden min-w-64 items-center gap-2 rounded-lg border border-line bg-paper px-3 py-2 text-sm text-zinc-500 lg:flex">
            <Search className="size-4" />
            <span className="truncate">Search reports, users, settings</span>
          </div>

          {isAuthenticated ? (
            <>
              <div className="hidden min-w-0 text-right sm:block">
                <p className="truncate text-sm font-semibold text-ink">
                  {user?.username || user?.email || 'Account'}
                </p>
                <p className="text-xs text-zinc-500">Signed in</p>
              </div>
              <Button type="button" variant="ghost" onClick={() => void onLogout()}>
                <LogOut className="size-4" />
                Logout
              </Button>
            </>
          ) : (
            <Link to="/admin/login">
              <Button type="button" variant="primary">
                <LogIn className="size-4" />
                Login
              </Button>
            </Link>
          )}
        </div>
      </div>

      {mobileOpen ? (
        <nav id="mobile-navigation" className="mt-3 grid gap-1 md:hidden">
          {appRoutes.map((route) => {
            const Icon = route.icon;
            return (
              <NavLink
                key={route.path}
                to={route.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `focus-ring flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive ? 'bg-moss text-white' : 'text-zinc-600 hover:bg-zinc-100 hover:text-ink'
                  }`
                }
              >
                <Icon className="size-4" />
                {route.label}
              </NavLink>
            );
          })}
        </nav>
      ) : null}
    </header>
  );
}
