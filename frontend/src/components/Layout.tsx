import { NavLink, Outlet } from 'react-router-dom';
import { LayoutGrid, Package, Receipt, Boxes } from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/products', label: 'Inventory', icon: Package, end: false },
  { to: '/sales', label: 'Sales', icon: Receipt, end: false },
];

const Layout = () => {
  return (
    <div className="flex min-h-screen bg-ledger-bg">
      <aside className="hidden w-60 flex-col border-r border-ledger-line bg-brand-600 px-4 py-6 text-white md:flex">
        <div className="mb-8 flex items-center gap-2 px-2">
          <Boxes className="h-6 w-6 text-brand-100" strokeWidth={2.2} />
          <span className="font-display text-lg font-semibold tracking-tight">Stockroom</span>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-white/10 text-white' : 'text-brand-100 hover:bg-white/5 hover:text-white'
                )
              }
            >
              <Icon className="h-4 w-4" strokeWidth={2} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="rounded-md border border-white/10 bg-white/5 px-3 py-3 text-xs text-brand-100">
          <p className="font-medium text-white">Rimshack Company Ltd</p>
          <p className="mt-0.5 text-brand-100/80">Inventory & Sales Ledger</p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-ledger-line bg-ledger-panel px-4 py-3 md:hidden">
          <div className="flex items-center gap-2">
            <Boxes className="h-5 w-5 text-brand-600" />
            <span className="font-display text-base font-semibold">Stockroom</span>
          </div>
        </header>

        <nav className="flex justify-around border-b border-ledger-line bg-ledger-panel px-2 py-2 md:hidden">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                clsx(
                  'flex flex-col items-center gap-0.5 rounded-md px-3 py-1.5 text-xs font-medium',
                  isActive ? 'text-brand-600' : 'text-ledger-slate'
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
