import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthBackdropLayout } from '../../../components/layout/AuthBackdropLayout';
import { Button } from '../../../components/ui/Button';
import { FormError } from '../../../components/ui/FormError';
import { TextField } from '../../../components/ui/TextField';
import { useAuthSession } from '../../../hooks/useAuthSession';
import { authService } from '../../auth/services/authService';
import { AvatarUpload } from '../components/AvatarUpload';
import { CropPhotoModal } from '../components/CropPhotoModal';
import { profileSchema, type ProfileFormValues } from '../schemas/profileSchemas';

export function ProfileCompletionPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = (location.state as { returnTo?: string } | null)?.returnTo;
  const { user, setAuthenticatedUser } = useAuthSession();

  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(user?.profile?.avatarUrl);
  const [pendingCropSrc, setPendingCropSrc] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | undefined>();
  const [usernameError, setUsernameError] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.profile?.firstName ?? '',
      lastName: user?.profile?.lastName ?? '',
      username: user?.profile?.username ?? '',
    },
    mode: 'onTouched',
  });

  const [firstName, lastName, username] = useWatch({
    control: form.control,
    name: ['firstName', 'lastName', 'username'],
  });

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const isFormReady =
    Boolean(avatarUrl) &&
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    profileSchema.safeParse({ firstName, lastName, username }).success;

  const handleFileSelected = (file: File) => {
    setUploadError(undefined);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPendingCropSrc(reader.result);
      } else {
        setUploadError('Unable to read image file.');
      }
    };
    reader.onerror = () => {
      setUploadError('Unable to read image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (values: ProfileFormValues) => {
    if (!avatarUrl) {
      setUploadError('Please upload a profile photo to continue.');
      return;
    }

    setUsernameError(undefined);
    setIsSubmitting(true);
    try {
      const updatedUser = await authService.completeProfile(user.id, {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        username: values.username.trim().toLowerCase(),
        avatarUrl,
      });
      setAuthenticatedUser(updatedUser);
      navigate(returnTo ?? '/onboarding/website', { replace: true });
    } catch (err) {
      setUsernameError(
        err instanceof Error ? err.message : 'This username is already taken.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeUsernameError = usernameError ?? form.formState.errors.username?.message;

  return (
    <AuthBackdropLayout blurIntensity="strong">
      <div className="w-full max-w-[440px] bg-white border border-[#e2e0e6] rounded-[16px] shadow-[0px_4px_16px_0px_rgba(0,0,0,0.06)] px-6 sm:px-[40px] py-[48px] flex flex-col items-center gap-[24px]">
        <div className="flex flex-col items-center gap-[8px] text-center">
          <h1 className="font-['Inter',sans-serif] text-[28px] font-bold leading-tight text-[#353241]">
            Complete your profile
          </h1>
          <p className="font-['Inter',sans-serif] text-[14px] font-normal text-[#5f5f69]">
            This is how fans will see you.
          </p>
        </div>

        <AvatarUpload
          avatarUrl={avatarUrl}
          uploadError={uploadError}
          onFileSelected={handleFileSelected}
          onValidationError={(msg) => setUploadError(msg)}
        />

        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          noValidate
          className="flex flex-col gap-[24px] w-full"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px] w-full">
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="profile-first-name"
                className="font-['Inter',sans-serif] text-[13px] font-medium text-[#5f5f69]"
              >
                First Name
              </label>
              <TextField
                id="profile-first-name"
                placeholder="First name"
                hasError={Boolean(form.formState.errors.firstName)}
                {...form.register('firstName')}
              />
              <FormError message={form.formState.errors.firstName?.message} />
            </div>

            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="profile-last-name"
                className="font-['Inter',sans-serif] text-[13px] font-medium text-[#5f5f69]"
              >
                Last Name
              </label>
              <TextField
                id="profile-last-name"
                placeholder="Last name"
                hasError={Boolean(form.formState.errors.lastName)}
                {...form.register('lastName')}
              />
              <FormError message={form.formState.errors.lastName?.message} />
            </div>
          </div>

          <div className="flex flex-col gap-[6px] w-full">
            <label
              htmlFor="profile-username"
              className="font-['Inter',sans-serif] text-[13px] font-medium text-[#5f5f69]"
            >
              Username
            </label>
            <TextField
              id="profile-username"
              placeholder="Choose a username"
              hasError={Boolean(activeUsernameError)}
              {...form.register('username', {
                onChange: () => {
                  if (usernameError) setUsernameError(undefined);
                },
              })}
            />
            <FormError message={activeUsernameError} />
          </div>

          <p className="font-['Inter',sans-serif] text-[12px] font-normal text-[#6c6c77] text-center -mt-2">
            creators.app/{username.trim().toLowerCase() || 'username'}
          </p>

          <Button
            type="submit"
            inactive={!isFormReady || isSubmitting}
            disabled={isSubmitting}
            className={`font-['Inter',sans-serif] font-medium ${
              isFormReady && !isSubmitting
                ? '!bg-[#592eff] hover:!bg-[#4820db] active:!bg-[#3b18bf] text-white'
                : ''
            }`}
          >
            {isSubmitting ? 'Saving...' : 'Continue'}
          </Button>
        </form>
      </div>

      {pendingCropSrc && (
        <CropPhotoModal
          key={pendingCropSrc}
          imageSrc={pendingCropSrc}
          onCancel={() => setPendingCropSrc(null)}
          onSave={(cropped) => {
            setAvatarUrl(cropped);
            setPendingCropSrc(null);
            setUploadError(undefined);
          }}
        />
      )}
    </AuthBackdropLayout>
  );
}
