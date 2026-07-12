import { NavLink } from 'react-router-dom';
import { appRoutes } from '../routes';

export default function Sidebar() {
  return (
    <aside className="hidden h-screen w-64 shrink-0 overflow-y-auto border-r border-line bg-ink px-4 py-5 text-white md:block">
      <div className="mb-8 px-2">
        <p className="text-xl font-bold">MyApp</p>
        <p className="mt-1 text-sm text-zinc-300">Operations dashboard</p>
      </div>
      <nav className="space-y-1">
        {appRoutes.map((route) => {
          const Icon = route.icon;
          return (
            <NavLink
              key={route.path}
              to={route.path}
              className={({ isActive }) =>
                `focus-ring flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-moss text-white' : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="size-4" />
              {route.label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
