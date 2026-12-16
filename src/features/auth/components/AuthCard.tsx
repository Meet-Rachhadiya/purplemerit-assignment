import React from 'react';

interface AuthCardProps {
  children: React.ReactNode;
  className?: string;
}

export function AuthCard({ children, className = '' }: AuthCardProps) {
  return (
    <div
      className={`w-full max-w-[560px] bg-white border border-[#e2e0e6] rounded-[24px] shadow-[0px_4px_12px_0px_rgba(0,0,0,0.08)] overflow-hidden ${className}`.trim()}
    >
      {children}
    </div>
  );
}
