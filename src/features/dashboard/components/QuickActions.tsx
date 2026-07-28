import { Link } from 'react-router-dom';
import { BookOpen, CreditCard, GraduationCap, Megaphone } from 'lucide-react';
import { ROUTES } from '@/app/router/routes.config';

const quickActions = [
  { label: 'Add Student', description: 'Create a new student record', icon: GraduationCap, to: ROUTES.ADMIN_STUDENTS },
  { label: 'Create Course', description: 'Set up courses and units', icon: BookOpen, to: ROUTES.ADMIN_COURSES },
  { label: 'Create Invoice', description: 'Generate Remita RRR', icon: CreditCard, to: ROUTES.ADMIN_INVOICES },
  { label: 'Post Notice', description: 'Publish an announcement', icon: Megaphone, to: ROUTES.ADMIN_ANNOUNCEMENTS },
];

export default function QuickActions() {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-lg font-bold text-slate-950 dark:text-white">Quick Actions</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.label}
              to={action.to}
              className="rounded-lg border border-slate-200 p-4 hover:border-primary-300 hover:bg-primary-50 dark:border-slate-800 dark:hover:border-primary-700 dark:hover:bg-primary-900/20"
            >
              <Icon className="text-primary-700 dark:text-primary-300" size={20} aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-slate-950 dark:text-white">{action.label}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{action.description}</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
