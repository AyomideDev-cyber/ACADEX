import { FormEvent, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/app/router/routes.config';
import { resetPassword } from '@/features/auth/services/authService';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await resetPassword(email);
      toast.success('Password reset email sent.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to send reset email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-xl">
        <h1 className="mb-2 text-center text-3xl font-bold text-dark-900">Forgot Password?</h1>
        <p className="mb-8 text-center text-gray-600">Enter your email to reset your password.</p>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <input type="email" placeholder="your@email.com" className="w-full" value={email} required onChange={(event) => setEmail(event.target.value)} />
          <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send Reset Link'}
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
