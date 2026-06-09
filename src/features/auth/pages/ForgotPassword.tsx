import { Link } from 'react-router-dom';
import { ROUTES } from '@/app/router/routes.config';

export default function ForgotPassword() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-xl">
        <h1 className="mb-2 text-center text-3xl font-bold text-dark-900">Forgot Password?</h1>
        <p className="mb-8 text-center text-gray-600">Enter your email to reset your password.</p>

        <form className="space-y-4">
          <input type="email" placeholder="your@email.com" className="w-full" />
          <button type="submit" className="btn btn-primary w-full">
            Send Reset Link
          </button>
        </form>

        <p className="mt-4 text-center text-sm">
          <Link to={ROUTES.LOGIN} className="font-semibold text-primary-600">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
