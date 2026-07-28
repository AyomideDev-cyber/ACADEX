import { CheckCircle2 } from 'lucide-react';
import type { RecentActivity } from '@/features/dashboard/services/dashboardService';

interface ActivityPanelProps {
  activities: RecentActivity[];
}

const fallbackActivities: RecentActivity[] = [
  { id: 'fallback-1', title: 'No live activity yet', description: 'Recent activity from Firestore will appear here.', time: 'Now', type: 'system' },
];

export default function ActivityPanel({ activities }: ActivityPanelProps) {
  const items = activities.length > 0 ? activities : fallbackActivities;

  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-200 p-5 dark:border-slate-800">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">Recent Activities</h2>
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {items.map((activity) => (
          <div key={activity.id} className="flex gap-3 p-5">
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200">
              <CheckCircle2 size={17} aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold text-slate-950 dark:text-white">{activity.title}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{activity.description}</p>
              <p className="mt-2 text-xs font-medium text-slate-400">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
