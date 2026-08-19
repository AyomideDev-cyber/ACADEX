import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, Moon, School, Sun } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';

interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

interface PortalLayoutProps {
  title: string;
  subtitle: string;
  navItems: NavItem[];
  children: ReactNode;
}

export default function PortalLayout({ title, subtitle, navItems, children }: PortalLayoutProps) {
  const location = useLocation();
  const { logout, user } = useAuthStore();
  const { darkMode, toggleDarkMode } = useUIStore();

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 text-gray-950 dark:bg-slate-950 dark:text-white">
        <div className="grid min-h-screen lg:grid-cols-[260px_1fr]">
          <aside className="border-b border-gray-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-900 lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
            <div className="flex items-center justify-between gap-3 lg:block">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary-600 text-white">
                  <School size={22} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-lg font-bold dark:text-white">Acadex</p>
                  <p className="text-xs font-medium text-gray-500 dark:text-slate-400">{subtitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 lg:hidden">
                <button
                  type="button"
                  className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  onClick={toggleDarkMode}
                  title="Toggle theme"
                >
                  {darkMode ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} />}
                </button>
                <button type="button" className="btn btn-secondary gap-2" onClick={logout}>
                  <LogOut size={18} aria-hidden="true" />
                  Logout
                </button>
              </div>
            </div>

            <nav className="mt-4 flex gap-2 overflow-x-auto lg:mt-8 lg:block lg:space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;

                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium lg:w-full ${
                      active
                        ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-200'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`}
                  >
                    <Icon size={18} aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>

          <main className="min-w-0">
            <header className="border-b border-gray-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-900 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-primary-700 dark:text-primary-400">{title}</p>
                  <h1 className="mt-1 text-2xl font-bold text-gray-950 dark:text-white">{user?.displayName ?? 'Portal user'}</h1>
                </div>
                <div className="hidden items-center gap-2 lg:flex">
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    onClick={toggleDarkMode}
                    title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                  >
                    {darkMode ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-slate-600" />}
                    <span>{darkMode ? 'Light' : 'Dark'}</span>
                  </button>
                  <button type="button" className="btn btn-secondary gap-2" onClick={logout}>
                    <LogOut size={18} aria-hidden="true" />
                    Logout
                  </button>
                </div>
              </div>
            </header>
            <div className="px-4 py-6 sm:px-6 lg:px-8">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
