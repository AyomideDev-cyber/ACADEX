import { FormEvent, useState } from 'react';
import toast from 'react-hot-toast';
import { GraduationCap, Moon, ShieldCheck, Sun, UserCog, Users } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/app/router/routes.config';
import { DEMO_ACCOUNTS, type DemoAccount } from '@/features/auth/data/demoAccounts';
import { loginWithEmailPassword } from '@/features/auth/services/authService';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import type { UserRole } from '@/shared/types';

const portalOptions: Array<{
  label: string;
  role: UserRole;
  description: string;
  icon: typeof ShieldCheck;
}> = [
  { label: 'Super Admin', role: 'super_admin', description: 'System owner access', icon: ShieldCheck },
  { label: 'Admin', role: 'admin', description: 'School operations', icon: UserCog },
  { label: 'Lecturer', role: 'lecturer', description: 'Courses and results', icon: Users },
  { label: 'Student', role: 'student', description: 'Fees and academics', icon: GraduationCap },
];

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { error, logout, setEmailVerified, setError, setUser } = useAuthStore();
  const { darkMode, toggleDarkMode } = useUIStore();
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = typeof location.state === 'object' && location.state && 'from' in location.state ? String(location.state.from) : ROUTES.DASHBOARD;

  const handleDemoSelect = (account: DemoAccount) => {
    setEmail(account.email);
    setPassword(account.password);
    setSelectedRole(account.role);
    setError(null);
  };

  const handleQuickDemoLogin = async (account: DemoAccount) => {
    setEmail(account.email);
    setPassword(account.password);
    setSelectedRole(account.role);
    setError(null);
    setSubmitting(true);

    try {
      const result = await loginWithEmailPassword({ email: account.email, password: account.password, rememberMe: true });
      setUser(result.user);
      setEmailVerified(result.emailVerified);
      toast.success(`Signed in as ${account.label}.`);
      navigate(result.emailVerified ? redirectTo : ROUTES.EMAIL_VERIFICATION, { replace: true });
    } catch (authError) {
      const message = authError instanceof Error ? authError.message : 'Unable to sign in.';
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const result = await loginWithEmailPassword({ email, password, rememberMe });

      if (result.user.role !== selectedRole) {
        await logout();
        throw new Error(`This account is registered as ${result.user.role.replace('_', ' ')}. Select the correct login portal and try again.`);
      }

      setUser(result.user);
      setEmailVerified(result.emailVerified);
      toast.success('Login successful.');
      navigate(result.emailVerified ? redirectTo : ROUTES.EMAIL_VERIFICATION, { replace: true });
    } catch (authError) {
      const message = authError instanceof Error ? authError.message : 'Unable to sign in.';
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gray-50 dark:bg-slate-950 px-4 py-8 transition-colors">
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <button
          type="button"
          onClick={toggleDarkMode}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {darkMode ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-slate-600" />}
          <span>{darkMode ? 'Light' : 'Dark'} Mode</span>
        </button>
      </div>

      <div className="w-full max-w-5xl rounded-lg bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 p-6 shadow-xl md:p-8">
        {/* Public Demo Access Banner */}
        <div className="mb-6 rounded-lg border border-primary-200 dark:border-primary-900/50 bg-primary-50/70 dark:bg-primary-950/40 p-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary-800 dark:text-primary-300">Public Live Demonstration</p>
          <p className="mt-1 text-sm font-medium text-primary-950 dark:text-primary-100">
            Welcome! Explore the Smart School Portal as a Super Admin, Admin, Lecturer, or Student using the 1-click public demo accounts below.
          </p>
        </div>

        <h1 className="mb-2 text-center text-3xl font-bold text-dark-900 dark:text-white">Smart School</h1>
        <p className="mb-8 text-center text-gray-600 dark:text-slate-400">Management Portal</p>

        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {portalOptions.map((option) => {
              const Icon = option.icon;
              const active = selectedRole === option.role;

              return (
                <button
                  key={option.role}
                  type="button"
                  className={`flex items-center gap-3 rounded-lg border p-4 text-left transition ${
                    active
                      ? 'border-primary-500 bg-primary-50 text-primary-900 dark:bg-primary-900/30 dark:text-primary-200 dark:border-primary-500'
                      : 'border-gray-200 bg-white text-gray-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300 hover:border-primary-200 hover:bg-gray-50 dark:hover:bg-slate-800'
                  }`}
                  onClick={() => setSelectedRole(option.role)}
                >
                  <span className={`rounded-lg p-2 ${active ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300' : 'bg-gray-100 text-gray-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-semibold dark:text-white">{option.label}</span>
                    <span className="mt-1 block text-sm text-gray-500 dark:text-slate-400">{option.description}</span>
                  </span>
                </button>
              );
            })}
          </section>

          <form className="space-y-4 rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5" onSubmit={handleSubmit}>
            <div>
              <p className="text-sm font-semibold uppercase text-primary-700 dark:text-primary-400">{selectedRole.replace('_', ' ')} Login</p>
              <h2 className="mt-1 text-xl font-bold text-gray-950 dark:text-white">Sign in to your portal</h2>
            </div>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-gray-700 dark:text-slate-300">Email</span>
              <input
                type="email"
                placeholder="your@email.com"
                className="w-full rounded-md border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-gray-900 dark:text-white px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                value={email}
                required
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-gray-700 dark:text-slate-300">Password</span>
              <input
                type="password"
                placeholder="Enter your password"
                className="w-full rounded-md border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-gray-900 dark:text-white px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                value={password}
                required
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>

            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-slate-300">
              <input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} />
              Remember me on this device
            </label>

            {error ? <p className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p> : null}

            <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
              {submitting ? 'Signing in...' : `Sign In as ${portalOptions.find((option) => option.role === selectedRole)?.label}`}
            </button>

            <div className="flex items-center justify-between text-sm">
              <Link to={ROUTES.FORGOT_PASSWORD} className="font-semibold text-primary-600 dark:text-primary-400 hover:underline">
                Forgot password?
              </Link>
              <Link to={ROUTES.REGISTER} className="font-semibold text-primary-600 dark:text-primary-400 hover:underline">
                Student signup
              </Link>
            </div>
          </form>
        </div>

        <section className="mt-8 border-t border-gray-200 dark:border-slate-800 pt-6">
          <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Public Demo Accounts</h3>
              <p className="text-xs text-gray-400 dark:text-slate-500">1-click instant login or autofill credentials for testing</p>
            </div>
            <span className="inline-flex items-center rounded-full bg-emerald-50 dark:bg-emerald-950/80 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 w-fit border border-emerald-200 dark:border-emerald-800">
              Live Public Demo
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DEMO_ACCOUNTS.map((account) => (
              <div
                key={account.role}
                className="flex flex-col justify-between rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-800/40 p-3.5 transition hover:border-primary-300 dark:hover:border-primary-500 hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-900 dark:text-white">{account.label}</span>
                    <button
                      type="button"
                      onClick={() => handleDemoSelect(account)}
                      className="text-[10px] font-medium text-gray-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-300 underline"
                      title="Autofill form without logging in"
                    >
                      Fill form
                    </button>
                  </div>
                  <p className="mt-1 truncate text-[11px] text-gray-500 dark:text-slate-400" title={account.email}>
                    {account.email}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleQuickDemoLogin(account)}
                  className="mt-3 flex w-full items-center justify-center gap-1 rounded-md bg-primary-600 dark:bg-primary-700 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-primary-700 dark:hover:bg-primary-600 active:bg-primary-800 disabled:opacity-50 transition"
                >
                  Quick Sign In &rarr;
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
