import { lazy, Suspense, useEffect } from 'react';
import { HashRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ROUTES } from './router/routes.config';
import ProtectedRoute from '@/features/auth/components/ProtectedRoute';
import EmailVerification from '@/features/auth/pages/EmailVerification';
import ForgotPassword from '@/features/auth/pages/ForgotPassword';
import Login from '@/features/auth/pages/Login';
import Register from '@/features/auth/pages/Register';
import { SESSION_TIMEOUT_MS, subscribeToAuthState } from '@/features/auth/services/authService';
import AuditLogsPage from '@/features/admin/pages/AuditLogsPage';
import NotFound from '@/features/errors/pages/NotFound';
import ResourceManagementPage from '@/features/admin/pages/ResourceManagementPage';
import UsersManagementPage from '@/features/admin/pages/UsersManagementPage';
import PortalPage from '@/features/portal/pages/PortalPage';
import { homePages, lecturerPages, studentPages } from '@/features/portal/data/portalPages';
import { useAuthStore } from '@/stores/authStore';

const AdminFinancePage = lazy(() => import('@/features/finance/pages/AdminFinancePage'));
const Dashboard = lazy(() => import('@/features/dashboard/pages/Dashboard'));
const StudentsPage = lazy(() => import('@/features/students/pages/StudentsPage'));
const StudentProfilePage = lazy(() => import('@/features/students/pages/StudentProfilePage'));
const StudentPayFeesPage = lazy(() => import('@/features/finance/pages/StudentPayFeesPage'));

function App() {
  const { loading, logout, setEmailVerified, setLoading, setUser, user } = useAuthStore();
  useEffect(() => {
    const unsubscribe = subscribeToAuthState((result) => {
      setUser(result?.user ?? null);
      setEmailVerified(result?.emailVerified ?? false);
      setLoading(false);
    });

    return unsubscribe;
  }, [setEmailVerified, setLoading, setUser]);

  useEffect(() => {
    if (!user) {
      return undefined;
    }

    let timeoutId = window.setTimeout(() => {
      void logout();
    }, SESSION_TIMEOUT_MS);

    const resetTimer = () => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        void logout();
      }, SESSION_TIMEOUT_MS);
    };

    const events = ['click', 'keydown', 'mousemove', 'scroll', 'touchstart'];
    events.forEach((eventName) => window.addEventListener(eventName, resetTimer));

    return () => {
      window.clearTimeout(timeoutId);
      events.forEach((eventName) => window.removeEventListener(eventName, resetTimer));
    };
  }, [logout, user]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-white dark:bg-dark-900">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
      <Suspense
        fallback={
          <div className="flex h-screen items-center justify-center bg-white">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
          </div>
        }
      >
        <Routes>
        <Route path="/" element={<Navigate to={user ? ROUTES.DASHBOARD : ROUTES.LOGIN} replace />} />
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.REGISTER} element={<Register />} />
        <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
        <Route path={ROUTES.EMAIL_VERIFICATION} element={user ? <EmailVerification /> : <Navigate to={ROUTES.LOGIN} replace />} />
        <Route
          path={ROUTES.DASHBOARD}
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path={ROUTES.ADMIN_HOME} element={<ProtectedRoute allowedRoles={['admin', 'super_admin']}><PortalPage role="admin" config={homePages.admin} /></ProtectedRoute>} />
        <Route path={ROUTES.ADMIN_USERS} element={<ProtectedRoute allowedRoles={['admin', 'super_admin']}><UsersManagementPage /></ProtectedRoute>} />
        <Route path={ROUTES.ADMIN_STUDENTS} element={<ProtectedRoute allowedRoles={['admin', 'super_admin']}><StudentsPage /></ProtectedRoute>} />
        <Route path={ROUTES.ADMIN_STUDENT_PROFILE} element={<ProtectedRoute allowedRoles={['admin', 'super_admin']}><StudentProfilePage /></ProtectedRoute>} />
        <Route path={ROUTES.ADMIN_COURSES} element={<ProtectedRoute allowedRoles={['admin', 'super_admin']}><ResourceManagementPage resource="courses" /></ProtectedRoute>} />
        <Route path={ROUTES.ADMIN_DEPARTMENTS} element={<ProtectedRoute allowedRoles={['admin', 'super_admin']}><ResourceManagementPage resource="departments" /></ProtectedRoute>} />
        <Route path={ROUTES.ADMIN_FACULTIES} element={<ProtectedRoute allowedRoles={['admin', 'super_admin']}><ResourceManagementPage resource="faculties" /></ProtectedRoute>} />
        <Route path={ROUTES.ADMIN_RESULTS} element={<ProtectedRoute allowedRoles={['admin', 'super_admin']}><ResourceManagementPage resource="results" /></ProtectedRoute>} />
        <Route path={ROUTES.ADMIN_PAYMENTS} element={<ProtectedRoute allowedRoles={['admin', 'super_admin']}><AdminFinancePage view="payments" /></ProtectedRoute>} />
        <Route path={ROUTES.ADMIN_INVOICES} element={<ProtectedRoute allowedRoles={['admin', 'super_admin']}><AdminFinancePage view="invoices" /></ProtectedRoute>} />
        <Route path={ROUTES.ADMIN_RECEIPTS} element={<ProtectedRoute allowedRoles={['admin', 'super_admin']}><AdminFinancePage view="receipts" /></ProtectedRoute>} />
        <Route path={ROUTES.ADMIN_TRANSACTIONS} element={<ProtectedRoute allowedRoles={['admin', 'super_admin']}><AdminFinancePage view="transactions" /></ProtectedRoute>} />
        <Route path={ROUTES.ADMIN_ANNOUNCEMENTS} element={<ProtectedRoute allowedRoles={['admin', 'super_admin']}><ResourceManagementPage resource="announcements" /></ProtectedRoute>} />
        <Route path={ROUTES.ADMIN_SEMESTERS} element={<ProtectedRoute allowedRoles={['admin', 'super_admin']}><ResourceManagementPage resource="semesters" /></ProtectedRoute>} />
        <Route path={ROUTES.ADMIN_AUDIT_LOGS} element={<ProtectedRoute allowedRoles={['super_admin']}><AuditLogsPage /></ProtectedRoute>} />
        <Route path={ROUTES.STUDENT_HOME} element={<ProtectedRoute allowedRoles={['student']}><PortalPage role="student" config={homePages.student} /></ProtectedRoute>} />
        <Route path={ROUTES.STUDENT_COURSES} element={<ProtectedRoute allowedRoles={['student']}><PortalPage role="student" config={studentPages.courses} /></ProtectedRoute>} />
        <Route path={ROUTES.STUDENT_RESULTS} element={<ProtectedRoute allowedRoles={['student']}><PortalPage role="student" config={studentPages.results} /></ProtectedRoute>} />
        <Route path={ROUTES.STUDENT_ATTENDANCE} element={<ProtectedRoute allowedRoles={['student']}><PortalPage role="student" config={studentPages.attendance} /></ProtectedRoute>} />
        <Route path={ROUTES.STUDENT_PAYMENTS} element={<ProtectedRoute allowedRoles={['student']}><PortalPage role="student" config={studentPages.payments} /></ProtectedRoute>} />
        <Route path={ROUTES.STUDENT_PAY_FEES} element={<ProtectedRoute allowedRoles={['student']}><StudentPayFeesPage /></ProtectedRoute>} />
        <Route path={ROUTES.STUDENT_PROFILE} element={<ProtectedRoute allowedRoles={['student']}><PortalPage role="student" config={studentPages.profile} /></ProtectedRoute>} />
        <Route path={ROUTES.LECTURER_HOME} element={<ProtectedRoute allowedRoles={['lecturer']}><PortalPage role="lecturer" config={homePages.lecturer} /></ProtectedRoute>} />
        <Route path={ROUTES.LECTURER_COURSES} element={<ProtectedRoute allowedRoles={['lecturer']}><PortalPage role="lecturer" config={lecturerPages.courses} /></ProtectedRoute>} />
        <Route path={ROUTES.LECTURER_GRADES} element={<ProtectedRoute allowedRoles={['lecturer']}><PortalPage role="lecturer" config={lecturerPages.grades} /></ProtectedRoute>} />
        <Route path={ROUTES.LECTURER_ATTENDANCE} element={<ProtectedRoute allowedRoles={['lecturer']}><PortalPage role="lecturer" config={lecturerPages.attendance} /></ProtectedRoute>} />
        <Route path={ROUTES.LECTURER_PROFILE} element={<ProtectedRoute allowedRoles={['lecturer']}><PortalPage role="lecturer" config={lecturerPages.profile} /></ProtectedRoute>} />
        <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
        <Route path="*" element={<Navigate to={ROUTES.NOT_FOUND} replace />} />
        </Routes>
      </Suspense>
      <Toaster position="top-right" />
    </Router>
  );
}

export default App;
