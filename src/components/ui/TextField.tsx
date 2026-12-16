import React, { forwardRef } from 'react';

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  rightElement?: React.ReactNode;
  containerClassName?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ hasError = false, rightElement, containerClassName = '', className = '', ...props }, ref) => {
    const borderClasses = hasError
      ? 'border-[1.5px] border-[#db332e]'
      : 'border border-[#e2e0e6] focus-within:border-[#18171d]';

    return (
      <div
        className={`relative flex items-center h-[56px] w-full px-[16px] rounded-[8px] bg-white transition-colors ${borderClasses} ${containerClassName}`.trim()}
      >
        <input
          ref={ref}
          className={`w-full bg-transparent text-[16px] leading-[24px] text-[#17171c] placeholder:text-[#6c6c77] outline-none ${
            rightElement ? 'pr-9' : ''
          } ${className}`.trim()}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-[16px] top-1/2 -translate-y-1/2 flex items-center justify-center">
            {rightElement}
          </div>
        )}
      </div>
    );
  }
);

TextField.displayName = 'TextField';
