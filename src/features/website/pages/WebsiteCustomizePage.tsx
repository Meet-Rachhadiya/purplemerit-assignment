import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { useAuthSession } from '../../../hooks/useAuthSession';
import type { WebsiteAppearance } from '../../../types/auth';
import { authService } from '../../auth/services/authService';
import { CreatorWebsitePreview } from '../components/CreatorWebsitePreview';
import { CustomizePanel } from '../components/CustomizePanel';

export function WebsiteCustomizePage() {
  const navigate = useNavigate();
  const { user, setAuthenticatedUser } = useAuthSession();

  const [appearance, setAppearance] = useState<WebsiteAppearance>(
    user?.websiteAppearance ?? { color: 'purple', font: 'Geist' }
  );
  const [isSaving, setIsSaving] = useState(false);

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const creatorName = user.profile
    ? `${user.profile.firstName} ${user.profile.lastName}`.trim()
    : 'Aanya Kapoor';
  const username = user.profile?.username || 'aanya';

  const handleCompleteBuilding = async () => {
    setIsSaving(true);
    try {
      const updatedUser = await authService.saveWebsiteAppearance(user.id, appearance);
      setAuthenticatedUser(updatedUser);
      navigate('/dashboard');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSkipToDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#353241]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-[48px] pt-[40px] pb-[56px]">
        {/* Header (1:1910 & 1:1911) */}
        <header className="text-center flex flex-col items-center gap-[4px] mb-[42px]">
          <h1 className="text-[28px] sm:text-[32px] font-semibold leading-[36px] text-[#353241]">
            Here&apos;s your website
          </h1>
          <p className="text-[15px] leading-[22px] text-[#5f5f69]">
            Preview and customize the look — you can always change this later.
          </p>
        </header>

        {/* Main 2-column grid (800px preview + 512px panel at 1440px) */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,800px)_512px] gap-[23px] items-start justify-center">
          <div className="flex flex-col gap-[32px] w-full min-w-0">
            <CreatorWebsitePreview
              creatorName={creatorName}
              username={username}
              avatarUrl={user.profile?.avatarUrl}
              appearance={appearance}
            />

            {/* Bottom CTA Row (1:2492) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-[17px]">
              <Button
                type="button"
                onClick={handleCompleteBuilding}
                disabled={isSaving}
                fullWidth={false}
                className="h-[52px] sm:h-[64px] sm:min-w-[278px] px-[16px] whitespace-nowrap rounded-[8px] !bg-[#592eff] hover:!bg-[#4820db] active:!bg-[#3b18bf] text-white"
              >
                {isSaving ? 'Saving...' : 'Complete Building the Website'}
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={handleSkipToDashboard}
                disabled={isSaving}
                fullWidth={false}
                className="h-[52px] sm:h-[64px] sm:min-w-[217px] px-[16px] whitespace-nowrap rounded-[8px]"
              >
                Skip to Dashboard
              </Button>
            </div>
          </div>

          <CustomizePanel
            appearance={appearance}
            onColorChange={(color) => setAppearance((prev) => ({ ...prev, color }))}
            onFontChange={(font) => setAppearance((prev) => ({ ...prev, font }))}
          />
        </div>
      </div>
    </div>
  );
}
