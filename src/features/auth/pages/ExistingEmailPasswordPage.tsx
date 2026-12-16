import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Navigate, useNavigate } from 'react-router-dom';
import { EmailChip } from '../../../components/common/EmailChip';
import { AuthBackdropLayout } from '../../../components/layout/AuthBackdropLayout';
import { Button } from '../../../components/ui/Button';
import { FormError } from '../../../components/ui/FormError';
import { TextField } from '../../../components/ui/TextField';
import { useAuthSession } from '../../../hooks/useAuthSession';
import { AuthCard } from '../components/AuthCard';
import {
  loginPasswordSchema,
  type LoginPasswordFormValues,
} from '../schemas/authSchemas';
import { authService } from '../services/authService';

export function ExistingEmailPasswordPage() {
  const navigate = useNavigate();
  const { pendingAuth, setAuthenticatedUser } = useAuthSession();

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | undefined>();

  const form = useForm<LoginPasswordFormValues>({
    resolver: zodResolver(loginPasswordSchema),
    defaultValues: { password: '' },
  });

  const passwordValue = useWatch({ control: form.control, name: 'password' });

  if (!pendingAuth || pendingAuth.channel !== 'email') {
    return <Navigate to="/auth" replace />;
  }
  const displayError = authError ?? form.formState.errors.password?.message;

  const handleSubmit = async (values: LoginPasswordFormValues) => {
    setAuthError(undefined);
    setIsSubmitting(true);
    try {
      const user = await authService.loginWithEmail(pendingAuth.identifier, values.password);
      setAuthenticatedUser(user);
      // Per Figma dev note: already-registered users skip 3f (Profile Completion) and 3g (Website Builder)
      if (user.profileCompleted) {
        navigate('/dashboard');
      } else {
        navigate('/onboarding/profile');
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Incorrect password. Try again or reset it.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthBackdropLayout blurIntensity="strong">
      <AuthCard className="p-6 sm:p-[48px]">
        <div className="flex flex-col gap-[24px] w-full">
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

          <EmailChip
            value={pendingAuth.identifier}
            onEdit={() => navigate('/auth')}
          />

          <div className="flex flex-col gap-[4px] w-full">
            <h1 className="text-[18px] font-medium leading-[28px] text-[#353241]">
              Enter your password
            </h1>
            <p className="text-[16px] font-normal leading-[24px] text-[#5f5f69]">
              Welcome back! Enter your password to continue.
            </p>
          </div>

          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            noValidate
            className="flex flex-col gap-[24px] w-full"
          >
            <div className="flex flex-col gap-[8px] w-full">
              <TextField
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                hasError={Boolean(displayError)}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="text-[#5f5f69] hover:text-[#353241]"
                  >
                    {showPassword ? (
                      <EyeOff className="size-[20px]" strokeWidth={1.75} />
                    ) : (
                      <Eye className="size-[20px]" strokeWidth={1.75} />
                    )}
                  </button>
                }
                {...form.register('password', {
                  onChange: () => {
                    if (authError) setAuthError(undefined);
                  },
                })}
              />

              <FormError message={displayError} />

              <div className="flex justify-end w-full">
                <button
                  type="button"
                  onClick={() => navigate('/auth/reset-password')}
                  className="text-[16px] font-semibold leading-[24px] text-[#18171d] hover:opacity-75 transition-opacity"
                >
                  Forgot password?
                </button>
              </div>
            </div>

            <Button
              type="submit"
              inactive={passwordValue.length === 0 || isSubmitting}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Logging In...' : 'Log In'}
            </Button>
          </form>
        </div>
      </AuthCard>
    </AuthBackdropLayout>
  );
}
