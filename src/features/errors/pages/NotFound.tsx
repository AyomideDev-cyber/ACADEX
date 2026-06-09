import { Link } from 'react-router-dom';
import { ROUTES } from '@/app/router/routes.config';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-dark-900">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-primary-600">404</h1>
        <p className="mt-4 text-2xl font-semibold text-gray-800 dark:text-white">Page Not Found</p>
        <p className="mt-2 text-gray-600 dark:text-gray-400">The page you're looking for does not exist.</p>
        <Link to={ROUTES.DASHBOARD} className="btn btn-primary mt-8">
          Go Back Home
        </Link>
      </div>
    </div>
  );
}
