import {
  AlertCircle,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  GraduationCap,
  LogOut,
  Megaphone,
  School,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ROUTES } from '@/app/router/routes.config';
import { adminNav, lecturerNav, studentNav } from '@/features/portal/data/portalPages';
import { useAuthStore } from '@/stores/authStore';

const adminStats = [
  { label: 'Students', value: '1,248', delta: '+84 this term', icon: GraduationCap, color: 'text-primary-700', bg: 'bg-primary-50' },
  { label: 'Lecturers', value: '76', delta: '8 departments', icon: Users, color: 'text-emerald-700', bg: 'bg-emerald-50' },
  { label: 'Courses', value: '142', delta: '36 active today', icon: BookOpen, color: 'text-violet-700', bg: 'bg-violet-50' },
  { label: 'Pending Results', value: '19', delta: 'Needs approval', icon: ClipboardList, color: 'text-amber-700', bg: 'bg-amber-50' },
];

const enrollmentData = [
  { level: 'ND I', students: 342 },
  { level: 'ND II', students: 308 },
  { level: 'HND I', students: 294 },
  { level: 'HND II', students: 304 },
];

const pendingWork = [
  { title: 'Approve CSC 214 results', owner: 'Dr. I. Bello', meta: '64 students', priority: 'High' },
  { title: 'Review fee clearance list', owner: 'Bursary Unit', meta: '27 pending', priority: 'Medium' },
  { title: 'Publish semester timetable', owner: 'Academic Office', meta: 'Draft ready', priority: 'High' },
  { title: 'Verify new lecturer accounts', owner: 'HR Admin', meta: '5 accounts', priority: 'Low' },
];

const recentStudents = [
  { name: 'Amina Yusuf', matric: 'ACX/23/0412', department: 'Computer Science', status: 'Active' },
  { name: 'Daniel Okoro', matric: 'ACX/22/0188', department: 'Accounting', status: 'Active' },
  { name: 'Grace Nwankwo', matric: 'ACX/23/0571', department: 'Mass Communication', status: 'Pending' },
  { name: 'Samuel Musa', matric: 'ACX/21/0094', department: 'Business Admin', status: 'Active' },
];

const quickActions = [
  { label: 'Add Student', icon: GraduationCap, to: ROUTES.ADMIN_USERS },
  { label: 'Create Course', icon: BookOpen, to: ROUTES.ADMIN_COURSES },
  { label: 'Post Notice', icon: Megaphone, to: ROUTES.ADMIN_ANNOUNCEMENTS },
  { label: 'Record Payment', icon: CreditCard, to: ROUTES.ADMIN_PAYMENTS },
];

const studentStats = [
  { label: 'Registered Courses', value: '8', delta: '18 credit units', icon: BookOpen, color: 'text-primary-700', bg: 'bg-primary-50' },
  { label: 'Attendance', value: '92%', delta: 'Good standing', icon: CheckCircle2, color: 'text-emerald-700', bg: 'bg-emerald-50' },
  { label: 'Current GPA', value: '4.28', delta: 'Last semester', icon: BarChart3, color: 'text-violet-700', bg: 'bg-violet-50' },
  { label: 'Fees Balance', value: 'NGN 0', delta: 'Cleared', icon: CreditCard, color: 'text-amber-700', bg: 'bg-amber-50' },
];

function StatCard({ stat }: { stat: (typeof adminStats)[number] }) {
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
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-slate-50 text-gray-950">
      <div className="grid min-h-screen lg:grid-cols-[260px_1fr]">
        <aside className="hidden border-r border-gray-200 bg-white px-5 py-6 lg:block">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary-600 text-white">
              <School size={22} aria-hidden="true" />
            </span>
            <div>
              <p className="text-lg font-bold">Acadex</p>
              <p className="text-xs font-medium text-gray-500">Admin Console</p>
            </div>
          </div>

          <nav className="mt-8 space-y-1">
            {adminNav.map((item) => {
              const Icon = item.icon;

              return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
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
        </aside>

        <main className="min-w-0">
          <header className="border-b border-gray-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-medium text-primary-700">Smart School Management System</p>
                <h1 className="mt-1 text-2xl font-bold text-gray-950">Welcome, {user?.displayName}</h1>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <label className="relative block">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input className="w-full pl-10 sm:w-72" placeholder="Search students, courses..." type="search" />
                </label>
                <button type="button" className="btn btn-secondary gap-2" onClick={logout}>
                  <LogOut size={18} aria-hidden="true" />
                  Logout
                </button>
              </div>
            </div>
          </header>

          <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {adminStats.map((stat) => (
                <StatCard key={stat.label} stat={stat} />
              ))}
            </section>

            <section className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
              <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">Enrollment by Level</h2>
                    <p className="text-sm text-gray-500">Current active student distribution</p>
                  </div>
                  <CalendarDays className="text-gray-400" size={20} aria-hidden="true" />
                </div>
                <div className="mt-6 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={enrollmentData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="level" tickLine={false} axisLine={false} />
                      <YAxis tickLine={false} axisLine={false} />
                      <Tooltip cursor={{ fill: '#f8fafc' }} />
                      <Bar dataKey="students" fill="#0284c7" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-bold">Quick Actions</h2>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {quickActions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <Link
                        key={action.label}
                        to={action.to}
                        className="rounded-lg border border-gray-200 bg-white p-4 text-left text-sm font-semibold text-gray-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
                      >
                        <Icon className="mb-3" size={20} aria-hidden="true" />
                        {action.label}
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <div className="flex gap-3">
                    <AlertCircle className="mt-0.5 text-amber-700" size={20} aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-amber-900">19 results need approval</p>
                      <p className="mt-1 text-sm text-amber-800">
                        Review pending lecturer submissions before publishing student records.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
              <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 p-5">
                  <h2 className="text-lg font-bold">Pending Admin Work</h2>
                </div>
                <div className="divide-y divide-gray-100">
                  {pendingWork.map((item) => (
                    <div key={item.title} className="flex items-center justify-between gap-4 p-5">
                      <div>
                        <p className="font-semibold text-gray-950">{item.title}</p>
                        <p className="mt-1 text-sm text-gray-500">
                          {item.owner} · {item.meta}
                        </p>
                      </div>
                      <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
                        {item.priority}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 p-5">
                  <h2 className="text-lg font-bold">Recent Students</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Student</th>
                        <th className="px-5 py-3 font-semibold">Department</th>
                        <th className="px-5 py-3 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {recentStudents.map((student) => (
                        <tr key={student.matric}>
                          <td className="px-5 py-4">
                            <p className="font-semibold text-gray-950">{student.name}</p>
                            <p className="text-xs text-gray-500">{student.matric}</p>
                          </td>
                          <td className="px-5 py-4 text-gray-600">{student.department}</td>
                          <td className="px-5 py-4">
                            <span
                              className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                                student.status === 'Active'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {student.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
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
            <StatCard key={stat.label} stat={stat} />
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
            <StatCard key={stat.label} stat={stat} />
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
