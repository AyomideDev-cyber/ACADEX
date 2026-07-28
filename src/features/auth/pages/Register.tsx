import { FormEvent, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/app/router/routes.config';
import { registerWithEmailPassword } from '@/features/auth/services/authService';
import { useAuthStore } from '@/stores/authStore';

export default function Register() {
  const navigate = useNavigate();
  const { setEmailVerified, setUser } = useAuthStore();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerWithEmailPassword({ displayName, email, password });
      setUser(result.user);
      setEmailVerified(result.emailVerified);
      toast.success('Account created. Check your email for verification.');
      navigate(ROUTES.EMAIL_VERIFICATION, { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-xl">
        <h1 className="mb-6 text-center text-3xl font-bold text-dark-900">Create Account</h1>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <input type="text" placeholder="Full name" className="w-full" value={displayName} required onChange={(event) => setDisplayName(event.target.value)} />
          <input type="email" placeholder="Email" className="w-full" value={email} required onChange={(event) => setEmail(event.target.value)} />
          <input type="password" placeholder="Password" className="w-full" value={password} required onChange={(event) => setPassword(event.target.value)} />
          <input
            type="password"
            placeholder="Confirm password"
            className="w-full"
            value={confirmPassword}
            required
            onChange={(event) => setConfirmPassword(event.target.value)}
          />

          <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create Account'}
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
