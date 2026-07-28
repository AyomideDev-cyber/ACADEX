import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/app/router/routes.config';
import { refreshEmailVerification, resendVerificationEmail } from '@/features/auth/services/authService';
import { useAuthStore } from '@/stores/authStore';

export default function EmailVerification() {
  const navigate = useNavigate();
  const { setEmailVerified, user } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const handleResend = async () => {
    setLoading(true);
    try {
      await resendVerificationEmail();
      toast.success('Verification email sent.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to send verification email.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const verified = await refreshEmailVerification();
      setEmailVerified(verified);
      if (verified) {
        toast.success('Email verified.');
        navigate(ROUTES.DASHBOARD, { replace: true });
      } else {
        toast.error('Email is not verified yet.');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to refresh verification status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-xl">
        <h1 className="text-center text-3xl font-bold text-dark-900">Verify your email</h1>
        <p className="mt-3 text-center text-gray-600">
          We sent a verification link to <span className="font-semibold">{user?.email}</span>. Verify your email before using the portal.
        </p>

        <div className="mt-8 grid gap-3">
          <button type="button" className="btn btn-primary w-full" disabled={loading} onClick={handleRefresh}>
            I have verified my email
          </button>
          <button type="button" className="btn btn-secondary w-full" disabled={loading} onClick={handleResend}>
            Resend verification email
          </button>
        </div>
      </div>
    </div>
  );
}
