import { ArrowRight, Calendar } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { CreatorWorkspaceLayout } from '../../../components/layout/CreatorWorkspaceLayout';
import { Button } from '../../../components/ui/Button';
import { useAuthSession } from '../../../hooks/useAuthSession';

export function DashboardHomePage() {
  const navigate = useNavigate();
  const { user } = useAuthSession();

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const firstName = user.profile?.firstName || 'Creator';

  return (
    <CreatorWorkspaceLayout>
      <div className="max-w-[1174px] mx-auto px-4 sm:px-8 lg:px-[40px] py-[32px] lg:py-[40px] flex flex-col gap-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-[28px] font-semibold text-[#18171d]">
            Welcome back, {firstName}
          </h1>
          <p className="text-[15px] text-[#5f5f69]">
            Manage your creator website and 1:1 bookings from your workspace.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white border border-[#e2e0e6] rounded-[16px] p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <div className="size-10 rounded-[10px] bg-[#efebff] text-[#592eff] flex items-center justify-center">
                <Calendar className="size-5" />
              </div>
              <h2 className="text-[18px] font-semibold text-[#18171d]">
                1:1 Bookings &amp; Calls
              </h2>
              <p className="text-[14px] text-[#5f5f69]">
                Set your availability, accept fan or brand call requests, and manage upcoming
                sessions.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => navigate('/bookings')}
              className="gap-2 !bg-[#592eff] hover:!bg-[#4820db] text-white"
            >
              <span>Go to Bookings</span>
              <ArrowRight className="size-4" />
            </Button>
          </div>

          <div className="bg-white border border-[#e2e0e6] rounded-[16px] p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <h2 className="text-[18px] font-semibold text-[#18171d]">Your Website</h2>
              <p className="text-[14px] text-[#5f5f69]">
                Live at{' '}
                <span className="font-medium text-[#18171d]">
                  creators.app/{user.profile?.username || 'aanya'}
                </span>
                . Customize colors and typography anytime.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/onboarding/website')}
            >
              Customize Website
            </Button>
          </div>
        </div>
      </div>
    </CreatorWorkspaceLayout>
  );
}
