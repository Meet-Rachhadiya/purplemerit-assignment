import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { EmailChip } from '../../../components/common/EmailChip';
import { AuthBackdropLayout } from '../../../components/layout/AuthBackdropLayout';
import { Button } from '../../../components/ui/Button';
import { useAuthSession } from '../../../hooks/useAuthSession';
import { AuthCard } from '../components/AuthCard';
import { authService } from '../services/authService';

export function CheckInboxPage() {
  const navigate = useNavigate();
  const { pendingAuth } = useAuthSession();
  const [resent, setResent] = useState(false);

  if (!pendingAuth || pendingAuth.channel !== 'email') {
    return <Navigate to="/auth" replace />;
  }

  const handleResend = async () => {
    await authService.requestPasswordReset(pendingAuth.identifier);
    setResent(true);
  };

  return (
    <AuthBackdropLayout blurIntensity="strong">
      <AuthCard className="p-6 sm:p-[48px]">
        <div className="flex flex-col gap-[24px] w-full">
          <div>
            <button
              type="button"
              onClick={() => navigate('/auth/reset-password')}
              aria-label="Back"
              className="inline-flex items-center justify-center text-[#5f5f69] hover:text-[#353241] transition-colors"
            >
              <ArrowLeft className="size-[16px]" strokeWidth={1.75} />
            </button>
          </div>

          <EmailChip
            value={pendingAuth.identifier}
            onEdit={() => navigate('/auth')}
          />

          <div className="flex flex-col gap-[4px] w-full">
            <h1 className="text-[18px] font-medium leading-[28px] text-[#353241]">
              Check your inbox
            </h1>
            <p className="text-[16px] font-normal leading-[24px] text-[#5f5f69]">
              We&apos;ve sent a password reset link to {pendingAuth.identifier}.
            </p>
          </div>

          <Button
            type="button"
            onClick={() => navigate('/auth/login-password')}
          >
            Back to Log In
          </Button>

          <p className="font-['Inter',sans-serif] text-[13px] font-normal text-[#6c6c77] text-center">
            {resent ? (
              'Reset link resent.'
            ) : (
              <>
                Didn&apos;t get it?{' '}
                <button
                  type="button"
                  onClick={handleResend}
                  className="text-[#353241] hover:underline font-medium"
                >
                  Resend link
                </button>
              </>
            )}
          </p>
        </div>
      </AuthCard>
    </AuthBackdropLayout>
  );
}
