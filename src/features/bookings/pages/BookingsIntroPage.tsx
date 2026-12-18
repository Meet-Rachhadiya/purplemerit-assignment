import { ArrowUpRight, Calendar, Handshake } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { CreatorWorkspaceLayout } from '../../../components/layout/CreatorWorkspaceLayout';
import { useAuthSession } from '../../../hooks/useAuthSession';

export function BookingsIntroPage() {
  const navigate = useNavigate();
  const { user } = useAuthSession();

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const handleStartSetup = () => {
    navigate('/bookings/availability');
  };

  return (
    <CreatorWorkspaceLayout>
      <div className="max-w-[1174px] mx-auto px-4 sm:px-8 lg:px-[40px] py-[32px] lg:py-[40px] flex flex-col gap-[20px]">
        {/* Header (3:6451) */}
        <header className="flex flex-col gap-[4px]">
          <h1 className="text-[28px] sm:text-[30px] font-semibold leading-[36px] text-[#18171d]">
            Bookings
          </h1>
          <p className="text-[15px] leading-[22px] text-[#5f5f69]">
            Get booked for 1:1 calls by fans and brands.
          </p>
        </header>

        {/* Intro Hero Card (3:6455) — Dark #18171d card */}
        <section className="bg-[#18171d] rounded-[16px] px-6 sm:px-[56px] py-[40px] sm:py-[52px] flex flex-col xl:flex-row items-center justify-between gap-[40px] overflow-hidden relative">
          <div className="flex flex-col items-start max-w-[540px] relative z-10">
            <span className="text-[11px] font-semibold tracking-[0.08em] text-[#9b9aa6] uppercase">
              BOOKINGS · 1:1 CALLS
            </span>

            <h2 className="mt-[18px] text-[28px] sm:text-[36px] font-semibold leading-[1.2] text-white max-w-[492px]">
              Get paid for your time,
              <br />
              and let brands come to you
            </h2>

            <p className="mt-[18px] text-[15px] leading-[24px] text-[#b4b3be] max-w-[520px]">
              Fans book paid video or voice calls with you. Brands book calls to talk collabs. You
              set the hours and prices — and approve every request.
            </p>

            <div className="mt-[22px]">
              <button
                type="button"
                onClick={handleStartSetup}
                className="h-[48px] px-[22px] rounded-[10px] bg-white hover:bg-[#f1f0ec] text-[#18171d] text-[15px] font-semibold inline-flex items-center gap-[8px] transition-colors"
              >
                <span>Set up bookings</span>
                <ArrowUpRight className="size-[16px]" />
              </button>
            </div>

            <p className="mt-[18px] text-[12.5px] leading-[17px] text-[#8b8a96]">
              Takes about 3 minutes. Nothing goes live until you share your link.
            </p>
          </div>

          {/* Right Preview Visual (3:6465) */}
          <div className="relative w-full max-w-[360px] h-[300px] flex items-center justify-center shrink-0">
            <div className="absolute size-[400px] rounded-full border border-white/[0.06]" />
            <div className="absolute size-[290px] rounded-full border border-white/[0.08]" />
            <div className="absolute size-[180px] rounded-full bg-white/[0.04]" />

            {/* Floating Request Card (3:6469) — Tilted clockwise (~3deg) */}
            <div className="relative z-10 w-[264px] bg-white rounded-[14px] shadow-[0px_12px_32px_rgba(0,0,0,0.35)] p-[16px] flex flex-col gap-[12px] -translate-y-4 rotate-[3deg]">
              <div className="flex items-start justify-between gap-[8px]">
                <div className="flex items-center gap-[8px] min-w-0">
                  <span className="size-[26px] rounded-full bg-[#f1f0ec] text-[#353241] text-[11px] font-semibold flex items-center justify-center shrink-0">
                    P
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#18171d] truncate">
                      Priya Sharma
                    </p>
                    <p className="text-[11px] text-[#5f5f69] truncate">
                      Video · 30 min · Thu 4:00 PM
                    </p>
                  </div>
                </div>
                <span className="text-[13px] font-semibold text-[#18171d] shrink-0">
                  ₹1,500
                </span>
              </div>

              <div className="grid grid-cols-2 gap-[6px]">
                <span className="h-[36px] rounded-[8px] border border-[#e2e0e6] bg-white text-[12px] font-semibold text-[#18171d] flex items-center justify-center">
                  Decline
                </span>
                <span className="h-[36px] rounded-[8px] bg-[#18171d] text-[12px] font-semibold text-white flex items-center justify-center">
                  Accept
                </span>
              </div>
            </div>

            {/* Floating Tag Pill (3:6482) */}
            <div className="absolute bottom-[46px] right-[16px] z-10 h-[28px] px-[12px] rounded-full bg-white shadow-md flex items-center gap-[6px]">
              <Handshake className="size-[12px] text-[#18171d]" />
              <span className="text-[11px] font-medium text-[#18171d]">
                Nike wants a collab call
              </span>
            </div>
          </div>
        </section>

        {/* Get started Card (3:6485) */}
        <section className="bg-white border border-[#e2e0e6] rounded-[16px] overflow-hidden">
          <div className="px-[28px] py-[16px] border-b border-[#f0eeeb] flex items-center justify-between gap-4">
            <span className="text-[11px] font-semibold tracking-[0.06em] text-[#5f5f69] uppercase">
              GET STARTED · 2 STEPS + 2 IS OPTIONAL
            </span>

            <div className="flex items-center gap-[10px]">
              <div className="flex items-center gap-[4px]">
                <span className="w-[24px] h-[4px] rounded-full bg-[#e2e0e6]" />
                <span className="w-[24px] h-[4px] rounded-full bg-[#e2e0e6]" />
              </div>
              <span className="text-[12px] font-medium text-[#6c6c77]">0 of 2 done</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#f0eeeb]">
            {/* Step 1 */}
            <div className="p-[28px] flex flex-col items-start gap-[10px]">
              <span className="size-[28px] rounded-[6px] bg-[#f1f0ec] text-[#5f5f69] text-[12px] font-semibold flex items-center justify-center">
                1
              </span>
              <h3 className="mt-1 text-[16px] font-semibold text-[#18171d]">
                Set your hours &amp; prices
              </h3>
              <p className="text-[14px] leading-[21px] text-[#5f5f69]">
                Pick when people can book you and what each call costs — all on one page.
              </p>
              <button
                type="button"
                onClick={handleStartSetup}
                className="mt-2 h-[36px] px-[14px] rounded-[8px] bg-[#18171d] hover:bg-[#2b2a34] text-[13px] font-semibold text-white inline-flex items-center gap-[8px] transition-colors"
              >
                <Calendar className="size-[14px] text-white" />
                <span>Set hours &amp; prices</span>
              </button>
            </div>

            {/* Step 2 (Optional) */}
            <div className="p-[28px] flex flex-col items-start gap-[10px]">
              <span className="size-[28px] rounded-[6px] bg-[#f1f0ec] text-[#5f5f69] text-[12px] font-semibold flex items-center justify-center">
                2
              </span>
              <div className="mt-1 flex items-center gap-[8px]">
                <h3 className="text-[16px] font-semibold text-[#18171d]">
                  Let AI take brand calls
                </h3>
                <span className="h-[22px] px-[10px] rounded-full bg-[#f1f0ec] text-[#5f5f69] text-[11px] font-medium inline-flex items-center">
                  Optional
                </span>
              </div>
              <p className="text-[14px] leading-[21px] text-[#5f5f69]">
                Your AI agent talks in your voice, finds out budget and timeline, and sends you a
                summary.
              </p>
            </div>
          </div>
        </section>
      </div>
    </CreatorWorkspaceLayout>
  );
}
