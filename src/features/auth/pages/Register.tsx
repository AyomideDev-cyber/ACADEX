import { Link } from 'react-router-dom';
import { ROUTES } from '@/app/router/routes.config';

export default function Register() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-xl">
        <h1 className="mb-6 text-center text-3xl font-bold text-dark-900">Create Account</h1>

        <form className="space-y-4">
          <input type="text" placeholder="Full name" className="w-full" />
          <input type="email" placeholder="Email" className="w-full" />
          <input type="password" placeholder="Password" className="w-full" />
          <input type="password" placeholder="Confirm password" className="w-full" />

          <button type="submit" className="btn btn-primary w-full">
            Create Account
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to={ROUTES.LOGIN} className="font-semibold text-primary-600">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
