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
  createPasswordSchema,
  type CreatePasswordFormValues,
} from '../schemas/authSchemas';
import { authService } from '../services/authService';

export function NewEmailPasswordPage() {
  const navigate = useNavigate();
  const { pendingAuth, setAuthenticatedUser } = useAuthSession();

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | undefined>();

  const form = useForm<CreatePasswordFormValues>({
    resolver: zodResolver(createPasswordSchema),
    defaultValues: { password: '' },
    mode: 'onTouched',
  });

  const passwordValue = useWatch({ control: form.control, name: 'password' });

  if (!pendingAuth || pendingAuth.channel !== 'email') {
    return <Navigate to="/auth" replace />;
  }
  const isPasswordValid = createPasswordSchema.safeParse({ password: passwordValue }).success;
  const displayError = serverError ?? form.formState.errors.password?.message;

  const handleSubmit = async (values: CreatePasswordFormValues) => {
    setServerError(undefined);
    setIsSubmitting(true);
    try {
      const user = await authService.registerWithEmail(pendingAuth.identifier, values.password);
      setAuthenticatedUser(user);
      navigate('/onboarding/profile');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to create account.');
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
              Create a password
            </h1>
            <p className="text-[16px] font-normal leading-[24px] text-[#5f5f69]">
              You&apos;re creating a new Creators.app account.
            </p>
          </div>

          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            noValidate
            className="flex flex-col gap-[24px] w-full"
          >
            <div className="flex flex-col gap-[12px] w-full">
              <TextField
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Create a password"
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
                {...form.register('password')}
              />

              {displayError ? (
                <FormError message={displayError} />
              ) : (
                <p className="font-['Inter',sans-serif] text-[12px] font-normal text-[#6c6c77]">
                  Use 8+ characters with a mix of letters, numbers &amp; symbols.
                </p>
              )}
            </div>

            <Button
              type="submit"
              inactive={!isPasswordValid || isSubmitting}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>
        </div>
      </AuthCard>
    </AuthBackdropLayout>
  );
}
