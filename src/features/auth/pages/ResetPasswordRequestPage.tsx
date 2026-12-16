import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { EmailChip } from '../../../components/common/EmailChip';
import { AuthBackdropLayout } from '../../../components/layout/AuthBackdropLayout';
import { Button } from '../../../components/ui/Button';
import { useAuthSession } from '../../../hooks/useAuthSession';
import { AuthCard } from '../components/AuthCard';
import { authService } from '../services/authService';

export function ResetPasswordRequestPage() {
  const navigate = useNavigate();
  const { pendingAuth } = useAuthSession();
  const [isSending, setIsSending] = useState(false);

  if (!pendingAuth || pendingAuth.channel !== 'email') {
    return <Navigate to="/auth" replace />;
  }

  const handleSendReset = async () => {
    setIsSending(true);
    try {
      await authService.requestPasswordReset(pendingAuth.identifier);
      navigate('/auth/check-inbox');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <AuthBackdropLayout blurIntensity="strong">
      <AuthCard className="p-6 sm:p-[48px]">
        <div className="flex flex-col gap-[24px] w-full">
          <div>
            <button
              type="button"
              onClick={() => navigate('/auth/login-password')}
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
              Reset your password
            </h1>
            <p className="text-[16px] font-normal leading-[24px] text-[#5f5f69]">
              We&apos;ll send a reset link to the email above.
            </p>
          </div>

          <Button
            type="button"
            onClick={handleSendReset}
            disabled={isSending}
          >
            {isSending ? 'Sending...' : 'Send Reset Link'}
          </Button>
        </div>
      </AuthCard>
    </AuthBackdropLayout>
  );
}
