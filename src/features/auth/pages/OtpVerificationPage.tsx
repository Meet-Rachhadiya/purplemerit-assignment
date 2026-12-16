import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AuthBackdropLayout } from '../../../components/layout/AuthBackdropLayout';
import { Button } from '../../../components/ui/Button';
import { FormError } from '../../../components/ui/FormError';
import { useAuthSession } from '../../../hooks/useAuthSession';
import { AuthCard } from '../components/AuthCard';
import { OtpInput } from '../components/OtpInput';
import { otpSchema } from '../schemas/authSchemas';
import { authService } from '../services/authService';

export function OtpVerificationPage() {
  const navigate = useNavigate();
  const { pendingAuth, setAuthenticatedUser } = useAuthSession();

  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | undefined>();

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  if (!pendingAuth || pendingAuth.channel !== 'phone') {
    return <Navigate to="/auth" replace />;
  }

  const formattedTime = `00:${String(secondsLeft).padStart(2, '0')}`;
  const isComplete = code.length === 6;

  const handleResend = async () => {
    if (secondsLeft > 0) return;
    setErrorMsg(undefined);
    await authService.sendOtp(pendingAuth.identifier);
    setSecondsLeft(30);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = otpSchema.safeParse({ code });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message);
      return;
    }

    setErrorMsg(undefined);
    setIsVerifying(true);
    try {
      const user = await authService.verifyOtp(pendingAuth.identifier, parsed.data.code);
      setAuthenticatedUser(user);
      if (user.profileCompleted) {
        navigate('/dashboard');
      } else {
        navigate('/onboarding/profile');
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Incorrect code. Please check and try again.'
      );
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <AuthBackdropLayout blurIntensity="strong">
      <AuthCard className="p-6 sm:p-[48px]">
        <form onSubmit={handleVerify} className="flex flex-col gap-[24px] w-full">
          <div>
            <button
              type="button"
              onClick={() => navigate('/auth')}
              aria-label="Back"
              className="inline-flex items-center justify-center text-[#5f5f69] hover:text-[#353241] transition-colors"
            >
              <ArrowLeft className="size-[16px]" strokeWidth={1.75} />
            </button>
          </div>

          <div className="flex flex-col gap-[4px] w-full">
            <h1 className="text-[18px] font-medium leading-[28px] text-[#353241]">
              Enter verification code
            </h1>
            <p className="text-[16px] font-normal leading-[24px] text-[#5f5f69]">
              We sent a 6-digit code to {pendingAuth.identifier}.
            </p>
          </div>

          <div className="flex flex-col gap-[8px] w-full">
            <OtpInput
              value={code}
              hasError={Boolean(errorMsg)}
              onChange={(val) => {
                setCode(val);
                if (errorMsg) setErrorMsg(undefined);
              }}
            />
            <FormError message={errorMsg} />
          </div>

          <div className="flex items-center justify-center gap-[4px] text-[12px] leading-[16px] w-full">
            <span className="text-[#5f5f69]">Didn&apos;t get a code?</span>
            {secondsLeft > 0 ? (
              <span className="text-[#353241]">Resend in {formattedTime}</span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                className="text-[#353241] font-semibold hover:underline"
              >
                Resend code
              </button>
            )}
          </div>

          <Button
            type="submit"
            inactive={!isComplete || isVerifying}
            disabled={isVerifying}
          >
            {isVerifying ? 'Verifying...' : 'Verify'}
          </Button>
        </form>
      </AuthCard>
    </AuthBackdropLayout>
  );
}
