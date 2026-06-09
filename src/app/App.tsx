import { useEffect } from 'react';
import { HashRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ROUTES } from './router/routes.config';
import ForgotPassword from '@/features/auth/pages/ForgotPassword';
import Login from '@/features/auth/pages/Login';
import Register from '@/features/auth/pages/Register';
import Dashboard from '@/features/dashboard/pages/Dashboard';
import NotFound from '@/features/errors/pages/NotFound';
import PortalPage from '@/features/portal/pages/PortalPage';
import { adminPages, homePages, lecturerPages, studentPages } from '@/features/portal/data/portalPages';
import type { UserRole } from '@/shared/types';
import { useAuthStore } from '@/stores/authStore';

function App() {
  const { loading, setLoading, user } = useAuthStore();

  const protectedPage = (element: JSX.Element, allowedRoles?: UserRole[]) => {
    if (!user) {
      return <Navigate to={ROUTES.LOGIN} replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return <Navigate to={ROUTES.DASHBOARD} replace />;
    }

    return element;
  };

  useEffect(() => {
    // Firebase auth persistence will be wired here when real credentials/services are added.
    setLoading(false);
  }, [setLoading]);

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
      <Routes>
        <Route path="/" element={<Navigate to={user ? ROUTES.DASHBOARD : ROUTES.LOGIN} replace />} />
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.REGISTER} element={<Register />} />
        <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
        <Route
          path={ROUTES.DASHBOARD}
          element={user ? <Dashboard /> : <Navigate to={ROUTES.LOGIN} replace />}
        />
        <Route path={ROUTES.ADMIN_HOME} element={protectedPage(<PortalPage role="admin" config={homePages.admin} />, ['admin', 'super_admin'])} />
        <Route path={ROUTES.ADMIN_USERS} element={protectedPage(<PortalPage role="admin" config={adminPages.users} />, ['admin', 'super_admin'])} />
        <Route path={ROUTES.ADMIN_COURSES} element={protectedPage(<PortalPage role="admin" config={adminPages.courses} />, ['admin', 'super_admin'])} />
        <Route path={ROUTES.ADMIN_DEPARTMENTS} element={protectedPage(<PortalPage role="admin" config={adminPages.departments} />, ['admin', 'super_admin'])} />
        <Route path={ROUTES.ADMIN_FACULTIES} element={protectedPage(<PortalPage role="admin" config={adminPages.faculties} />, ['admin', 'super_admin'])} />
        <Route path={ROUTES.ADMIN_RESULTS} element={protectedPage(<PortalPage role="admin" config={adminPages.results} />, ['admin', 'super_admin'])} />
        <Route path={ROUTES.ADMIN_PAYMENTS} element={protectedPage(<PortalPage role="admin" config={adminPages.payments} />, ['admin', 'super_admin'])} />
        <Route path={ROUTES.ADMIN_ANNOUNCEMENTS} element={protectedPage(<PortalPage role="admin" config={adminPages.announcements} />, ['admin', 'super_admin'])} />
        <Route path={ROUTES.ADMIN_SEMESTERS} element={protectedPage(<PortalPage role="admin" config={adminPages.semesters} />, ['admin', 'super_admin'])} />
        <Route path={ROUTES.STUDENT_HOME} element={protectedPage(<PortalPage role="student" config={homePages.student} />, ['student'])} />
        <Route path={ROUTES.STUDENT_COURSES} element={protectedPage(<PortalPage role="student" config={studentPages.courses} />, ['student'])} />
        <Route path={ROUTES.STUDENT_RESULTS} element={protectedPage(<PortalPage role="student" config={studentPages.results} />, ['student'])} />
        <Route path={ROUTES.STUDENT_ATTENDANCE} element={protectedPage(<PortalPage role="student" config={studentPages.attendance} />, ['student'])} />
        <Route path={ROUTES.STUDENT_PAYMENTS} element={protectedPage(<PortalPage role="student" config={studentPages.payments} />, ['student'])} />
        <Route path={ROUTES.STUDENT_PROFILE} element={protectedPage(<PortalPage role="student" config={studentPages.profile} />, ['student'])} />
        <Route path={ROUTES.LECTURER_HOME} element={protectedPage(<PortalPage role="lecturer" config={homePages.lecturer} />, ['lecturer'])} />
        <Route path={ROUTES.LECTURER_COURSES} element={protectedPage(<PortalPage role="lecturer" config={lecturerPages.courses} />, ['lecturer'])} />
        <Route path={ROUTES.LECTURER_GRADES} element={protectedPage(<PortalPage role="lecturer" config={lecturerPages.grades} />, ['lecturer'])} />
        <Route path={ROUTES.LECTURER_ATTENDANCE} element={protectedPage(<PortalPage role="lecturer" config={lecturerPages.attendance} />, ['lecturer'])} />
        <Route path={ROUTES.LECTURER_PROFILE} element={protectedPage(<PortalPage role="lecturer" config={lecturerPages.profile} />, ['lecturer'])} />
        <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
        <Route path="*" element={<Navigate to={ROUTES.NOT_FOUND} replace />} />
      </Routes>
      <Toaster position="top-right" />
    </Router>
  );
}

export default App;
