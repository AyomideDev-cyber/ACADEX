import { FormEvent, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/app/router/routes.config';
import { demoAccounts, signInWithDemoAccount } from '@/features/auth/services/demoAuth';
import { useAuthStore } from '@/stores/authStore';

export default function Login() {
  const { setError, setUser, error } = useAuthStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@acadex.test');
  const [password, setPassword] = useState('Admin@123');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim() || !password) {
      const message = 'Enter both email and password.';
      setError(message);
      toast.error(message);
      return;
    }

    const user = signInWithDemoAccount(email, password);

    if (!user) {
      const message = 'Invalid email or password. Use one of the demo logins below.';
      setError(message);
      toast.error(message);
      return;
    }

    setError(null);
    setUser({ ...user, lastLogin: new Date() });
    toast.success(`Welcome back, ${user.displayName}.`);
    navigate(ROUTES.DASHBOARD, { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-xl">
        <h1 className="mb-2 text-center text-3xl font-bold text-dark-900">Smart School</h1>
        <p className="mb-8 text-center text-gray-600">Management Portal</p>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">Email</span>
            <input
              type="email"
              placeholder="your@email.com"
              className="w-full"
              value={email}
              required
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">Password</span>
            <input
              type="password"
              placeholder="Enter your password"
              className="w-full"
              value={password}
              required
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}

          <button type="submit" className="btn btn-primary w-full">
            Sign In
          </button>
        </form>

        <div className="mt-6 rounded-lg bg-gray-50 p-4 text-sm text-gray-700">
          <p className="font-semibold text-dark-900">Demo logins</p>
          <div className="mt-3 space-y-2">
            {demoAccounts.map((account) => (
              <button
                key={account.email}
                type="button"
                className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-left hover:border-primary-300"
                onClick={() => {
                  setEmail(account.email);
                  setPassword(account.password);
                  setError(null);
                }}
              >
                <span className="block font-medium capitalize">{account.user.role}</span>
                <span className="block text-xs">{account.email}</span>
                <span className="block text-xs">Password: {account.password}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm">
          <Link to={ROUTES.FORGOT_PASSWORD} className="font-semibold text-primary-600">
            Forgot password?
          </Link>
          <Link to={ROUTES.REGISTER} className="font-semibold text-primary-600">
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}
