import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  inactive?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  inactive = false,
  fullWidth = true,
  className = '',
  disabled,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || inactive;

  const baseClasses =
    'inline-flex items-center justify-center h-[48px] px-[24px] py-[8px] rounded-[8px] text-[16px] font-semibold leading-[24px] transition-colors select-none';

  const widthClass = fullWidth ? 'w-full' : '';

  const variantClasses =
    variant === 'primary'
      ? isDisabled
        ? 'bg-[#e5e5e8] text-[#a6a6ad] cursor-not-allowed'
        : 'bg-[#18171d] text-white hover:bg-[#2a2933] active:bg-[#0f0e13]'
      : variant === 'secondary'
        ? 'bg-[#fafaf8] border border-[#e2e0e6] text-[#353241] hover:bg-[#f1f0ec]'
        : 'bg-transparent text-[#5f5f69] hover:text-[#353241] font-medium text-[14px]';

  return (
    <button
      disabled={disabled}
      className={`${baseClasses} ${widthClass} ${variantClasses} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
