import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface TimeOption {
  value: string;
  disabled?: boolean;
  hint?: string;
}

interface TimeSelectProps {
  label: string;
  value: string;
  options: TimeOption[];
  footerHint?: string;
  onChange: (value: string) => void;
}

export function TimeSelect({ label, value, options, footerHint, onChange }: TimeSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const selectedIndex = options.findIndex((option) => option.value === value);
    listRef.current.scrollTop = Math.max(0, (selectedIndex - 2) * 32);
  }, [isOpen, options, value]);

  const focusEnabledOption = (current: HTMLElement, direction: 1 | -1) => {
    const enabledOptions = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]:not(:disabled)') ?? []
    );
    const currentIndex = enabledOptions.indexOf(current as HTMLButtonElement);
    const next = enabledOptions[currentIndex + direction];
    next?.focus();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setIsOpen(true);
          }
        }}
        className="h-[28px] min-w-[104px] rounded-[6px] border border-[#d9d7df] bg-white px-[9px] inline-flex items-center justify-between gap-[8px] text-[12.5px] font-medium text-[#18171d] hover:border-[#a6a4ad] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#18171d]"
      >
        <span>{value}</span>
        <ChevronDown className="size-[12px] shrink-0 text-[#5f5f69]" />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-[calc(100%+4px)] z-40 w-[152px] max-h-[232px] overflow-hidden rounded-[8px] border border-[#e2e0e6] bg-white shadow-[0px_8px_24px_rgba(0,0,0,0.14)]">
          <div
            ref={listRef}
            role="listbox"
            aria-label={`${label} options`}
            className="time-select-options max-h-[192px] overflow-y-auto p-[4px]"
          >
            {options.map((option) => {
              const selected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  disabled={option.disabled}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                    triggerRef.current?.focus();
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      focusEnabledOption(event.currentTarget, 1);
                    } else if (event.key === 'ArrowUp') {
                      event.preventDefault();
                      focusEnabledOption(event.currentTarget, -1);
                    } else if (event.key === 'Home' || event.key === 'End') {
                      event.preventDefault();
                      const enabledOptions = listRef.current?.querySelectorAll<HTMLButtonElement>(
                        '[role="option"]:not(:disabled)'
                      );
                      const target =
                        event.key === 'Home'
                          ? enabledOptions?.[0]
                          : enabledOptions?.[enabledOptions.length - 1];
                      target?.focus();
                    }
                  }}
                  className={`h-[32px] w-full rounded-[5px] px-[8px] inline-flex items-center justify-between text-left text-[12.5px] transition-colors ${
                    option.disabled
                      ? 'cursor-not-allowed text-[#b8b7bf]'
                      : selected
                        ? 'bg-[#f1f0ec] font-semibold text-[#18171d]'
                        : 'text-[#353241] hover:bg-[#fafaf8]'
                  }`}
                >
                  <span>{option.value}</span>
                  <span className="flex items-center gap-[5px]">
                    {option.hint && <span className="text-[10px] text-[#92919a]">{option.hint}</span>}
                    {selected && <Check className="size-[12px] text-[#353241]" />}
                  </span>
                </button>
              );
            })}
          </div>
          {footerHint && (
            <div className="border-t border-[#f0eeeb] px-[8px] py-[6px] text-[10px] leading-[13px] text-[#92919a]">
              {footerHint}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
