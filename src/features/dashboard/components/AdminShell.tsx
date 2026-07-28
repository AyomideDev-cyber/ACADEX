import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, Menu, Moon, School, Sun, X } from 'lucide-react';
import { adminNav } from '@/features/portal/data/portalPages';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';

interface AdminShellProps {
  children: ReactNode;
}

export default function AdminShell({ children }: AdminShellProps) {
  const location = useLocation();
  const { logout, user } = useAuthStore();
  const { darkMode, sidebarOpen, toggleDarkMode, toggleSidebar } = useUIStore();

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-white">
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-slate-200 bg-white transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:-translate-x-72'
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary-600 text-white">
                <School size={22} aria-hidden="true" />
              </span>
              <div>
                <p className="font-bold leading-tight">Acadex</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Enterprise Admin</p>
              </div>
            </div>
            <button type="button" className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden" onClick={toggleSidebar}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <nav className="space-y-1 px-3 py-4">
            {adminNav.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.to;

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                    active
                      ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-200'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  <Icon size={18} aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className={`transition-all duration-200 ${sidebarOpen ? 'lg:pl-72' : 'lg:pl-0'}`}>
          <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
            <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3">
                <button type="button" className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800" onClick={toggleSidebar}>
                  <Menu size={20} aria-hidden="true" />
                </button>
                <div>
                  <p className="text-sm font-medium text-primary-700 dark:text-primary-300">Smart School Management System</p>
                  <h1 className="text-lg font-bold">Admin Dashboard</h1>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button type="button" className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800" onClick={toggleDarkMode}>
                  {darkMode ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
                </button>
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-semibold">{user?.displayName ?? 'Administrator'}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{user?.role ?? 'admin'}</p>
                </div>
                <button type="button" className="btn btn-secondary gap-2" onClick={logout}>
                  <LogOut size={18} aria-hidden="true" />
                  Logout
                </button>
              </div>
            </div>
          </header>

          <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
