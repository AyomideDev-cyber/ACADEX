import { collection, getCountFromServer, getDocs, limit, orderBy, query, Timestamp, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export interface DashboardMetric {
  totalStudents: number;
  totalLecturers: number;
  totalCourses: number;
  activeSessions: number;
  paymentsToday: number;
}

export interface ChartDatum {
  name: string;
  value: number;
}

export interface RecentActivity {
  id: string;
  title: string;
  description: string;
  time: string;
  type: 'payment' | 'student' | 'result' | 'notice' | 'system';
}

export interface AdminDashboardData {
  metrics: DashboardMetric;
  enrollment: ChartDatum[];
  revenue: ChartDatum[];
  departments: ChartDatum[];
  activities: RecentActivity[];
}

const fallbackDashboardData: AdminDashboardData = {
  metrics: {
    totalStudents: 0,
    totalLecturers: 0,
    totalCourses: 0,
    activeSessions: 0,
    paymentsToday: 0,
  },
  enrollment: [
    { name: 'ND I', value: 0 },
    { name: 'ND II', value: 0 },
    { name: 'HND I', value: 0 },
    { name: 'HND II', value: 0 },
  ],
  revenue: [
    { name: 'Jan', value: 0 },
    { name: 'Feb', value: 0 },
    { name: 'Mar', value: 0 },
    { name: 'Apr', value: 0 },
    { name: 'May', value: 0 },
    { name: 'Jun', value: 0 },
  ],
  departments: [],
  activities: [],
};

async function countCollection(path: string) {
  const snapshot = await getCountFromServer(collection(db, path));
  return snapshot.data().count;
}

async function countActiveSessions() {
  const snapshot = await getCountFromServer(query(collection(db, 'sessions'), where('isActive', '==', true)));
  return snapshot.data().count;
}

function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

async function getPaymentsToday() {
  const today = startOfToday();
  const snapshot = await getDocs(
    query(collection(db, 'feeInvoices'), where('paidAt', '>=', today.toISOString()), where('status', '==', 'Paid')),
  );

  return snapshot.docs.reduce((sum, invoiceDoc) => sum + Number(invoiceDoc.data().amountPaid ?? 0), 0);
}

async function getEnrollmentByLevel(): Promise<ChartDatum[]> {
  const snapshot = await getDocs(collection(db, 'students'));
  const levels = snapshot.docs.reduce<Record<string, number>>((acc, studentDoc) => {
    const level = String(studentDoc.data().level ?? 'Unassigned');
    acc[level] = (acc[level] ?? 0) + 1;
    return acc;
  }, {});

  return Object.entries(levels).map(([name, value]) => ({ name, value }));
}

async function getRevenueByMonth(): Promise<ChartDatum[]> {
  const snapshot = await getDocs(query(collection(db, 'feeInvoices'), where('status', '==', 'Paid')));
  const revenue = snapshot.docs.reduce<Record<string, number>>((acc, invoiceDoc) => {
    const data = invoiceDoc.data();
    const paidAt = typeof data.paidAt === 'string' ? new Date(data.paidAt) : data.paidAt instanceof Timestamp ? data.paidAt.toDate() : null;
    const label = paidAt ? paidAt.toLocaleString('en-US', { month: 'short' }) : 'Unknown';
    acc[label] = (acc[label] ?? 0) + Number(data.amountPaid ?? 0);
    return acc;
  }, {});

  return Object.entries(revenue).map(([name, value]) => ({ name, value }));
}

async function getDepartmentDistribution(): Promise<ChartDatum[]> {
  const snapshot = await getDocs(collection(db, 'students'));
  const departments = snapshot.docs.reduce<Record<string, number>>((acc, studentDoc) => {
    const department = String(studentDoc.data().department ?? 'Unassigned');
    acc[department] = (acc[department] ?? 0) + 1;
    return acc;
  }, {});

  return Object.entries(departments).map(([name, value]) => ({ name, value }));
}

async function getRecentActivities(): Promise<RecentActivity[]> {
  const snapshot = await getDocs(query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(6)));

  return snapshot.docs.map((activityDoc) => {
    const data = activityDoc.data();
    return {
      id: activityDoc.id,
      title: String(data.title ?? 'Activity'),
      description: String(data.description ?? ''),
      time: String(data.time ?? 'Recently'),
      type: (data.type ?? 'system') as RecentActivity['type'],
    };
  });
}

export async function fetchAdminDashboardData(): Promise<AdminDashboardData> {
  try {
    const [totalStudents, totalLecturers, totalCourses, activeSessions, paymentsToday, enrollment, revenue, departments, activities] =
      await Promise.all([
        countCollection('students'),
        countCollection('lecturers'),
        countCollection('courses'),
        countActiveSessions(),
        getPaymentsToday(),
        getEnrollmentByLevel(),
        getRevenueByMonth(),
        getDepartmentDistribution(),
        getRecentActivities(),
      ]);

    return {
      metrics: { totalStudents, totalLecturers, totalCourses, activeSessions, paymentsToday },
      enrollment: enrollment.length > 0 ? enrollment : fallbackDashboardData.enrollment,
      revenue: revenue.length > 0 ? revenue : fallbackDashboardData.revenue,
      departments,
      activities,
    };
  } catch {
    return fallbackDashboardData;
  }
}
