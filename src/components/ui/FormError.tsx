import { AlertTriangle } from 'lucide-react';

interface FormErrorProps {
  message?: string;
  className?: string;
}

export function FormError({ message, className = '' }: FormErrorProps) {
  if (!message) return null;

  return (
    <div className={`flex items-start gap-[6px] w-full ${className}`.trim()} role="alert">
      <AlertTriangle className="size-[14px] text-[#db332e] shrink-0 mt-[2px]" strokeWidth={1.75} />
      <p className="font-['Inter',sans-serif] text-[12px] leading-[1.35] text-[#db332e]">
        {message}
      </p>
    </div>
  );
}
