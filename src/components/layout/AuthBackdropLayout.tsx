import React from 'react';
import { LandingPage } from '../../features/landing/pages/LandingPage';

interface AuthBackdropLayoutProps {
  blurIntensity?: 'light' | 'strong';
  children: React.ReactNode;
}

export function AuthBackdropLayout({
  blurIntensity = 'strong',
  children,
}: AuthBackdropLayoutProps) {
  const overlayClasses =
    blurIntensity === 'light'
      ? 'backdrop-blur-[2px] bg-white/80'
      : 'backdrop-blur-[9.3px] bg-white/50';

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      <div aria-hidden="true" className="fixed inset-0 z-0 overflow-hidden">
        <LandingPage embedded />
      </div>

      <div
        className={`relative z-10 min-h-screen w-full flex items-center justify-center p-4 sm:p-6 ${overlayClasses}`}
      >
        {children}
      </div>
    </div>
  );
}
