import { FormEvent, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/app/router/routes.config';
import { loginWithEmailPassword } from '@/features/auth/services/authService';
import { useAuthStore } from '@/stores/authStore';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { error, setEmailVerified, setError, setUser } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = typeof location.state === 'object' && location.state && 'from' in location.state ? String(location.state.from) : ROUTES.DASHBOARD;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const result = await loginWithEmailPassword({ email, password, rememberMe });
      setUser(result.user);
      setEmailVerified(result.emailVerified);
      toast.success('Login successful.');
      navigate(result.emailVerified ? redirectTo : ROUTES.EMAIL_VERIFICATION, { replace: true });
    } catch (authError) {
      const message = authError instanceof Error ? authError.message : 'Unable to sign in.';
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-xl">
        <h1 className="mb-2 text-center text-3xl font-bold text-dark-900">Smart School</h1>
        <p className="mb-8 text-center text-gray-600">Management Portal</p>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">Email</span>
            <input type="email" placeholder="your@email.com" className="w-full" value={email} required onChange={(event) => setEmail(event.target.value)} />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">Password</span>
            <input type="password" placeholder="Enter your password" className="w-full" value={password} required onChange={(event) => setPassword(event.target.value)} />
          </label>

          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} />
            Remember me on this device
          </label>

          {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}

          <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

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
