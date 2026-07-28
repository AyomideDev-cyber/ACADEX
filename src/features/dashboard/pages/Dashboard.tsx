import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  GraduationCap,
  LogOut,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/app/router/routes.config';
import ActivityPanel from '@/features/dashboard/components/ActivityPanel';
import AdminShell from '@/features/dashboard/components/AdminShell';
import DashboardChart from '@/features/dashboard/components/DashboardChart';
import MetricCard from '@/features/dashboard/components/MetricCard';
import QuickActions from '@/features/dashboard/components/QuickActions';
import { fetchAdminDashboardData, type AdminDashboardData } from '@/features/dashboard/services/dashboardService';
import { lecturerNav, studentNav } from '@/features/portal/data/portalPages';
import { useAuthStore } from '@/stores/authStore';

const studentStats = [
  { label: 'Registered Courses', value: '8', delta: '18 credit units', icon: BookOpen, color: 'text-primary-700', bg: 'bg-primary-50' },
  { label: 'Attendance', value: '92%', delta: 'Good standing', icon: CheckCircle2, color: 'text-emerald-700', bg: 'bg-emerald-50' },
  { label: 'Current GPA', value: '4.28', delta: 'Last semester', icon: BarChart3, color: 'text-violet-700', bg: 'bg-violet-50' },
  { label: 'Fees Balance', value: 'NGN 0', delta: 'Cleared', icon: CreditCard, color: 'text-amber-700', bg: 'bg-amber-50' },
];

function LegacyStatCard({ stat }: { stat: (typeof studentStats)[number] }) {
  const Icon = stat.icon;

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">{stat.label}</p>
          <p className="mt-2 text-3xl font-bold text-gray-950">{stat.value}</p>
        </div>
        <span className={`rounded-lg p-2 ${stat.bg} ${stat.color}`}>
          <Icon size={20} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 text-sm text-gray-500">{stat.delta}</p>
    </section>
  );
}

function AdminDashboard() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);
      const dashboardData = await fetchAdminDashboardData();
      setData(dashboardData);
      setLoading(false);
    }

    void loadDashboard();
  }, []);

  const metrics = useMemo(
    () => [
      {
        label: 'Total Students',
        value: data?.metrics.totalStudents.toLocaleString() ?? '0',
        note: 'Fetched from students collection',
        icon: GraduationCap,
        tone: 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-200',
      },
      {
        label: 'Total Lecturers',
        value: data?.metrics.totalLecturers.toLocaleString() ?? '0',
        note: 'Fetched from lecturers collection',
        icon: Users,
        tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200',
      },
      {
        label: 'Total Courses',
        value: data?.metrics.totalCourses.toLocaleString() ?? '0',
        note: 'Fetched from courses collection',
        icon: BookOpen,
        tone: 'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-200',
      },
      {
        label: 'Active Sessions',
        value: data?.metrics.activeSessions.toLocaleString() ?? '0',
        note: 'Sessions marked active',
        icon: ClipboardList,
        tone: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
      },
      {
        label: 'Payments Today',
        value: `NGN ${(data?.metrics.paymentsToday ?? 0).toLocaleString()}`,
        note: 'Confirmed paid invoices today',
        icon: CreditCard,
        tone: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-200',
      },
    ],
    [data],
  );

  return (
    <AdminShell>
      <div className="space-y-6">
        <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase text-primary-700 dark:text-primary-300">Enterprise Overview</p>
            <h2 className="mt-1 text-3xl font-bold tracking-normal text-slate-950 dark:text-white">Command center</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Monitor enrollment, academic capacity, active sessions, and Remita-backed finance performance in one place.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            {loading ? 'Syncing Firebase data...' : 'Firebase data synced'}
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {metrics.map((metric) => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
          <DashboardChart
            title="Student Enrollment"
            description="Enrollment grouped by student level from Firestore."
            data={data?.enrollment ?? []}
          />
          <DashboardChart
            title="Revenue"
            description="Confirmed payment revenue grouped by month."
            data={data?.revenue ?? []}
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
          <DashboardChart
            title="Department Distribution"
            description="Student population by department."
            data={data?.departments ?? []}
            type="pie"
          />
          <QuickActions />
        </section>

        <ActivityPanel activities={data?.activities ?? []} />
      </div>
    </AdminShell>
  );
}

function StudentDashboard() {
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-slate-50 text-gray-950">
      <header className="border-b border-gray-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary-700">Student Portal</p>
            <h1 className="text-2xl font-bold">Welcome, {user?.displayName}</h1>
          </div>
          <button type="button" className="btn btn-secondary gap-2" onClick={logout}>
            <LogOut size={18} aria-hidden="true" />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto space-y-6 px-4 py-6 sm:px-6 lg:max-w-7xl lg:px-8">
        <nav className="flex gap-2 overflow-x-auto rounded-lg border border-gray-200 bg-white p-2 shadow-sm">
          {studentNav.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                  item.to === ROUTES.DASHBOARD
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-950'
                }`}
              >
                <Icon size={18} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {studentStats.map((stat) => (
            <LegacyStatCard key={stat.label} stat={stat} />
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold">Today</h2>
            <div className="mt-4 space-y-3">
              {['CSC 212 - Database Systems at 9:00 AM', 'MTH 203 - Linear Algebra at 12:00 PM', 'Submit software engineering assignment'].map(
                (item) => (
                  <div key={item} className="flex items-center gap-3 rounded-lg border border-gray-100 p-3">
                    <CheckCircle2 className="text-emerald-600" size={18} aria-hidden="true" />
                    <span className="text-sm font-medium text-gray-700">{item}</span>
                  </div>
                ),
              )}
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold">Academic Standing</h2>
            <div className="mt-4 rounded-lg bg-primary-50 p-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="text-primary-700" size={22} aria-hidden="true" />
                <div>
                  <p className="font-semibold text-primary-900">Good standing</p>
                  <p className="mt-1 text-sm text-primary-800">You are cleared for this semester.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function LecturerDashboard() {
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-slate-50 text-gray-950">
      <header className="border-b border-gray-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary-700">Lecturer Portal</p>
            <h1 className="text-2xl font-bold">Welcome, {user?.displayName}</h1>
          </div>
          <button type="button" className="btn btn-secondary gap-2" onClick={logout}>
            <LogOut size={18} aria-hidden="true" />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto space-y-6 px-4 py-6 sm:px-6 lg:max-w-7xl lg:px-8">
        <nav className="flex gap-2 overflow-x-auto rounded-lg border border-gray-200 bg-white p-2 shadow-sm">
          {lecturerNav.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                  item.to === ROUTES.DASHBOARD
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-950'
                }`}
              >
                <Icon size={18} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Assigned Courses', value: '5', delta: 'This semester', icon: BookOpen, color: 'text-primary-700', bg: 'bg-primary-50' },
            { label: 'Students', value: '286', delta: 'Across all classes', icon: Users, color: 'text-emerald-700', bg: 'bg-emerald-50' },
            { label: 'Pending Grades', value: '2', delta: 'Course sheets', icon: ClipboardList, color: 'text-violet-700', bg: 'bg-violet-50' },
            { label: 'Attendance Avg', value: '89%', delta: 'This week', icon: CheckCircle2, color: 'text-amber-700', bg: 'bg-amber-50' },
          ].map((stat) => (
            <LegacyStatCard key={stat.label} stat={stat} />
          ))}
        </section>

        <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold">Teaching Work Queue</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {['Enter CSC 224 grades', 'Mark CSC 212 attendance', 'Upload database notes'].map((item) => (
              <Link
                key={item}
                to={ROUTES.LECTURER_COURSES}
                className="rounded-lg border border-gray-200 p-4 text-sm font-semibold text-gray-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
              >
                {item}
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuthStore();

  if (user?.role === 'student') {
    return <StudentDashboard />;
  }

  if (user?.role === 'lecturer') {
    return <LecturerDashboard />;
  }

  return <AdminDashboard />;
}
