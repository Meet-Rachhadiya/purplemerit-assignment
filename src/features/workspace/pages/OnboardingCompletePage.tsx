import { LogOut, User } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { useAuthSession } from '../../../hooks/useAuthSession';

interface OnboardingCompletePageProps {
  mode: 'website' | 'dashboard';
}

export function OnboardingCompletePage({ mode }: OnboardingCompletePageProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuthSession();

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-[#fafaf8] flex items-center justify-center p-6">
      <div className="w-full max-w-[560px] bg-white border border-[#e2e0e6] rounded-[24px] shadow-[0px_4px_12px_0px_rgba(0,0,0,0.08)] p-8 sm:p-10 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="size-14 rounded-full bg-[#d9d9d9] overflow-hidden flex items-center justify-center">
              {user.profile?.avatarUrl ? (
                <img
                  src={user.profile.avatarUrl}
                  alt={user.profile.firstName}
                  className="size-full object-cover"
                />
              ) : (
                <User className="size-7 text-[#5f5f69]" />
              )}
            </div>
            <div>
              <h1 className="text-[20px] font-semibold text-[#353241]">
                {user.profile
                  ? `${user.profile.firstName} ${user.profile.lastName}`
                  : user.email || user.phone}
              </h1>
              <p className="text-[14px] text-[#5f5f69]">
                {user.profile?.username
                  ? `creators.app/${user.profile.username}`
                  : user.email || user.phone}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={handleLogout}
            className="h-10 px-4 text-[14px] gap-2"
          >
            <LogOut className="size-4" />
            <span>Sign out</span>
          </Button>
        </div>

        <div className="h-px bg-[#f0eeeb] w-full" />

        <div className="flex flex-col gap-2">
          <p className="text-[16px] font-semibold text-[#353241]">
            {mode === 'website'
              ? 'Next screen: 3g — Your Website (Preview + Customize)'
              : 'Next section: Bookings & Availability Dashboard'}
          </p>
          <p className="text-[14px] leading-[22px] text-[#5f5f69]">
            Authentication and profile onboarding completed successfully. Visual implementation for{' '}
            <span className="font-medium text-[#353241]">3g — Your Website</span> and the{' '}
            <span className="font-medium text-[#353241]">Bookings</span> dashboard is paused
            pending Figma design access for those frames.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {mode === 'website' ? (
            <Button type="button" onClick={() => navigate('/dashboard')}>
              Continue to Dashboard Preview
            </Button>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              <Button type="button" onClick={() => navigate('/onboarding/website')}>
                Customize Website
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/onboarding/profile')}
              >
                Edit Profile
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
