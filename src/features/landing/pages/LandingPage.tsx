import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';

interface LandingPageProps {
  embedded?: boolean;
}

export function LandingPage({ embedded = false }: LandingPageProps) {
  const navigate = useNavigate();
  const showcaseRef = useRef<HTMLDivElement>(null);

  const handleGoToAuth = () => {
    if (embedded) return;
    navigate('/auth');
  };

  const handleLearnMore = () => {
    if (embedded) return;
    showcaseRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      className={`bg-white flex flex-col w-full font-['Inter',sans-serif] ${
        embedded ? 'min-h-screen pointer-events-none select-none overflow-hidden' : 'min-h-screen'
      }`}
    >
      <header className="bg-[#f5f5f5] flex items-center justify-between px-4 sm:px-6 py-4 w-full shrink-0">
        <div
          className="bg-[#bfbfbf] h-[24px] w-[110px] shrink-0"
          aria-label="Brand logo"
        />

        <nav
          className="hidden md:flex bg-white items-center gap-[32px] text-[#737373] text-[14px] leading-normal"
          aria-label="Primary navigation"
        >
          <a href="#nav-1" onClick={(e) => e.preventDefault()} className="hover:text-[#333333] transition-colors">
            Nav 1
          </a>
          <a href="#nav-2" onClick={(e) => e.preventDefault()} className="hover:text-[#333333] transition-colors">
            Nav 2
          </a>
          <a href="#nav-3" onClick={(e) => e.preventDefault()} className="hover:text-[#333333] transition-colors">
            Nav 3
          </a>
          <a href="#nav-4" onClick={(e) => e.preventDefault()} className="hover:text-[#333333] transition-colors">
            Nav 4
          </a>
        </nav>

        <div className="flex items-center gap-6 sm:gap-8 shrink-0">
          <button
            type="button"
            onClick={handleGoToAuth}
            className="text-[#000100] text-[14px] font-normal hover:opacity-70 transition-opacity"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={handleGoToAuth}
            className="bg-[#1e1e1e] text-white text-[14px] font-normal px-[16px] py-[8px] rounded-[4px] hover:bg-[#333333] transition-colors whitespace-nowrap"
          >
            Join as a Creator
          </button>
        </div>
      </header>

      <main className="bg-[#fafafa] flex flex-col gap-[20px] items-center px-6 py-[72px] sm:py-[96px] flex-1 w-full">
        <p className="text-[#8c8c8c] text-[12px] tracking-[1.2px] font-normal uppercase text-center">
          PLACEHOLDER EYEBROW TEXT
        </p>

        <h1 className="text-[#333333] text-[36px] sm:text-[48px] font-bold leading-[1.2] text-center max-w-[760px]">
          Lo-Fi Dummy Headline Goes Here
        </h1>

        <p className="text-[#737373] text-[16px] sm:text-[18px] font-normal leading-[1.4] text-center max-w-[560px]">
          Placeholder supporting copy for the dummy landing page. This text stands in for real
          messaging until content is finalized.
        </p>

        <div className="bg-white flex items-start gap-[12px] mt-1">
          <button
            type="button"
            onClick={handleGoToAuth}
            className="bg-[#4d4d4d] text-white text-[14px] font-normal px-[24px] py-[12px] rounded-[4px] hover:bg-[#333333] transition-colors"
          >
            Get Started
          </button>
          <button
            type="button"
            onClick={handleLearnMore}
            className="border border-[#b3b3b3] bg-white text-[#4d4d4d] text-[14px] font-normal px-[24px] py-[12px] rounded-[4px] hover:bg-[#f5f5f5] transition-colors"
          >
            Learn More
          </button>
        </div>

        <div
          ref={showcaseRef}
          className="bg-[#d9d9d9] w-full max-w-[1000px] h-[280px] sm:h-[460px] flex items-center justify-center mt-2"
        >
          <span className="text-[#8c8c8c] text-[14px] font-normal">IMAGE PLACEHOLDER</span>
        </div>
      </main>
    </div>
  );
}
