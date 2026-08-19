import { CheckCircle2 } from 'lucide-react';
import PortalLayout from '@/features/portal/components/PortalLayout';
import type { PortalPageConfig } from '@/features/portal/data/portalPages';
import { adminNav, lecturerNav, studentNav } from '@/features/portal/data/portalPages';
import type { UserRole } from '@/shared/types';

interface PortalPageProps {
  config: PortalPageConfig;
  role: Extract<UserRole, 'admin' | 'lecturer' | 'student'>;
}

const navByRole = {
  admin: adminNav,
  lecturer: lecturerNav,
  student: studentNav,
};

const subtitleByRole = {
  admin: 'Admin Console',
  lecturer: 'Lecturer Portal',
  student: 'Student Portal',
};

export default function PortalPage({ config, role }: PortalPageProps) {
  const Icon = config.icon;

  return (
    <PortalLayout title={config.eyebrow} subtitle={subtitleByRole[role]} navItems={navByRole[role]}>
      <div className="space-y-6">
        <section className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">
                <Icon size={24} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold uppercase text-primary-700 dark:text-primary-400">{config.eyebrow}</p>
                <h2 className="mt-1 text-2xl font-bold text-gray-950 dark:text-white">{config.title}</h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600 dark:text-slate-400">{config.description}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {config.actions.map((action) => (
                <button key={action} type="button" className="btn btn-secondary">
                  {action}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {config.metrics.map((metric) => (
            <div key={metric.label} className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
              <p className="text-sm font-medium text-gray-500 dark:text-slate-400">{metric.label}</p>
              <p className="mt-2 text-3xl font-bold text-gray-950 dark:text-white">{metric.value}</p>
              <p className="mt-3 text-sm text-gray-500 dark:text-slate-400">{metric.note}</p>
            </div>
          ))}
        </section>

        <section className="rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="border-b border-gray-200 dark:border-slate-800 p-5">
            <h3 className="text-lg font-bold text-gray-950 dark:text-white">{config.title} Records</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-gray-50 dark:bg-slate-800/50 text-xs uppercase text-gray-500 dark:text-slate-400">
                <tr>
                  {config.table.columns.map((column) => (
                    <th key={column} className="px-5 py-3 font-semibold">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {config.table.rows.map((row) => (
                  <tr key={row.join('-')}>
                    {row.map((cell, index) => (
                      <td key={`${cell}-${index}`} className="px-5 py-4 text-gray-700 dark:text-slate-300">
                        {index === 0 ? <span className="font-semibold text-gray-950 dark:text-white">{cell}</span> : cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 p-5">
          <div className="flex gap-3">
            <CheckCircle2 className="mt-0.5 text-emerald-700 dark:text-emerald-400" size={20} aria-hidden="true" />
            <div>
              <p className="font-semibold text-emerald-900 dark:text-emerald-200">Page ready for live data</p>
              <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-300">
                This screen is structured for Firestore integration once the production data services are connected.
              </p>
            </div>
          </div>
        </section>
      </div>
    </PortalLayout>
  );
}
