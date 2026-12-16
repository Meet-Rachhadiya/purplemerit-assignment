import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { BrandMark } from '../../../components/common/BrandMark';
import { AuthBackdropLayout } from '../../../components/layout/AuthBackdropLayout';
import { Button } from '../../../components/ui/Button';
import { FormError } from '../../../components/ui/FormError';
import { TextField } from '../../../components/ui/TextField';
import { useAuthSession } from '../../../hooks/useAuthSession';
import type { AuthChannel } from '../../../types/auth';
import { AuthCard } from '../components/AuthCard';
import { SocialAuthButtons } from '../components/SocialAuthButtons';
import {
  emailSchema,
  phoneSchema,
  type EmailFormValues,
  type PhoneFormValues,
} from '../schemas/authSchemas';
import { authService } from '../services/authService';

export function AuthEntryPage() {
  const navigate = useNavigate();
  const { pendingAuth, setPendingAuth, setAuthenticatedUser } = useAuthSession();

  const [channel, setChannel] = useState<AuthChannel>(pendingAuth?.channel ?? 'email');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingSocial, setLoadingSocial] = useState<'google' | 'apple' | null>(null);
  const [serverError, setServerError] = useState<string | undefined>();

  const emailForm = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: pendingAuth?.channel === 'email' ? pendingAuth.identifier : '',
    },
    mode: 'onSubmit',
  });

  const phoneForm = useForm<PhoneFormValues>({
    resolver: zodResolver(phoneSchema),
    defaultValues: {
      phone: pendingAuth?.channel === 'phone' ? pendingAuth.identifier : '',
    },
    mode: 'onSubmit',
  });

  const emailValue = useWatch({ control: emailForm.control, name: 'email' });
  const phoneValue = useWatch({ control: phoneForm.control, name: 'phone' });

  const toggleChannel = () => {
    setServerError(undefined);
    emailForm.clearErrors();
    phoneForm.clearErrors();
    setChannel((prev) => (prev === 'email' ? 'phone' : 'email'));
  };

  const handleEmailSubmit = async (values: EmailFormValues) => {
    setServerError(undefined);
    setIsSubmitting(true);
    try {
      const { exists } = await authService.checkAccountExists('email', values.email);
      setPendingAuth({
        channel: 'email',
        identifier: values.email.trim(),
        isExistingAccount: exists,
      });
      navigate(exists ? '/auth/login-password' : '/auth/create-password');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to continue. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePhoneSubmit = async (values: PhoneFormValues) => {
    setServerError(undefined);
    setIsSubmitting(true);
    try {
      const { exists } = await authService.checkAccountExists('phone', values.phone);
      await authService.sendOtp(values.phone);
      setPendingAuth({
        channel: 'phone',
        identifier: values.phone.trim(),
        isExistingAccount: exists,
      });
      navigate('/auth/otp');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to send code. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'apple') => {
    setServerError(undefined);
    setLoadingSocial(provider);
    try {
      const user = await authService.signInWithSocial(provider);
      setAuthenticatedUser(user);
      if (user.profileCompleted) {
        navigate('/dashboard');
      } else {
        navigate('/onboarding/profile');
      }
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Social sign-in failed.');
    } finally {
      setLoadingSocial(null);
    }
  };

  const activeError =
    serverError ??
    (channel === 'email'
      ? emailForm.formState.errors.email?.message
      : phoneForm.formState.errors.phone?.message);

  const hasTypedValue =
    channel === 'email' ? emailValue.trim().length > 0 : phoneValue.trim().length > 0;

  return (
    <AuthBackdropLayout blurIntensity="light">
      <AuthCard>
        <div className="flex flex-col items-center gap-[24px] px-6 sm:px-[48px] pt-[48px] pb-[32px]">
          <BrandMark />

          <div className="flex flex-col gap-[4px] text-center w-full">
            <h1 className="text-[20px] font-semibold leading-[28px] text-[#353241]">
              Welcome to Creators.app
            </h1>
            <p className="text-[16px] font-normal leading-[24px] text-[#5f5f69]">
              Please sign in or sign up below.
            </p>
          </div>

          <div className="flex items-center justify-between w-full">
            <label
              htmlFor={channel === 'email' ? 'auth-email-input' : 'auth-phone-input'}
              className="text-[16px] font-semibold leading-[24px] text-[#353241]"
            >
              {channel === 'email' ? 'Email' : 'Mobile number'}
            </label>

            <button
              type="button"
              onClick={toggleChannel}
              className="inline-flex items-center gap-[6px] text-[16px] font-semibold leading-[24px] text-[#5f5f69] hover:text-[#353241] transition-colors"
            >
              {channel === 'email' ? (
                <>
                  <Smartphone className="size-[16px] shrink-0" strokeWidth={1.75} />
                  <span>Use Mobile Number</span>
                </>
              ) : (
                <>
                  <Mail className="size-[16px] shrink-0" strokeWidth={1.75} />
                  <span>Use Email</span>
                </>
              )}
            </button>
          </div>

          {channel === 'email' ? (
            <form
              onSubmit={emailForm.handleSubmit(handleEmailSubmit)}
              noValidate
              className="flex flex-col gap-[24px] w-full"
            >
              <div className="flex flex-col gap-[8px] w-full">
                <TextField
                  id="auth-email-input"
                  type="email"
                  autoComplete="email"
                  placeholder="you@email.com"
                  hasError={Boolean(activeError)}
                  {...emailForm.register('email')}
                />
                <FormError message={activeError} />
              </div>

              <Button
                type="submit"
                inactive={!hasTypedValue || isSubmitting}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Checking...' : 'Continue with Email'}
              </Button>
            </form>
          ) : (
            <form
              onSubmit={phoneForm.handleSubmit(handlePhoneSubmit)}
              noValidate
              className="flex flex-col gap-[24px] w-full"
            >
              <div className="flex flex-col gap-[8px] w-full">
                <TextField
                  id="auth-phone-input"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+91 00000 00000"
                  hasError={Boolean(activeError)}
                  {...phoneForm.register('phone')}
                />
                <FormError message={activeError} />
              </div>

              <Button
                type="submit"
                inactive={!hasTypedValue || isSubmitting}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending...' : 'Send Code'}
              </Button>
            </form>
          )}
        </div>

        <div className="h-px w-full bg-[#f0eeeb]" />

        {channel === 'email' && (
          <SocialAuthButtons
            onSocialLogin={handleSocialLogin}
            loadingProvider={loadingSocial}
          />
        )}
      </AuthCard>
    </AuthBackdropLayout>
  );
}
