import { Check } from 'lucide-react';
import { useState } from 'react';
import type { DayKey, DaySchedule, TimeBlock } from '../../../types/bookings';

interface CopyHoursPopoverProps {
  sourceDay: DaySchedule;
  allDays: DaySchedule[];
  onCancel: () => void;
  onApply: (targetKeys: DayKey[]) => void;
}

function serializeBlocks(blocks: TimeBlock[]): string {
  return blocks.map((b) => `${b.start}-${b.end}`).join('|');
}

function formatSummary(blocks: TimeBlock[]): string {
  if (blocks.length === 0) return 'Unavailable';
  return blocks.map((b) => `${b.start} – ${b.end}`).join(', ');
}

export function CopyHoursPopover({
  sourceDay,
  allDays,
  onCancel,
  onApply,
}: CopyHoursPopoverProps) {
  const sourceSig = serializeBlocks(sourceDay.blocks);
  const otherDays = allDays.filter((d) => d.key !== sourceDay.key);

  const matchingDays = otherDays.filter(
    (d) => d.enabled && serializeBlocks(d.blocks) === sourceSig
  );

  const [selectedKeys, setSelectedKeys] = useState<DayKey[]>(() =>
    otherDays
      .filter((d) => d.enabled && serializeBlocks(d.blocks) !== sourceSig)
      .map((d) => d.key)
  );

  const toggleDay = (key: DayKey) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const selectedDayNames = otherDays.filter((d) => selectedKeys.includes(d.key));
  const ctaLabel =
    selectedDayNames.length === 1
      ? `Copy to ${selectedDayNames[0].label}`
      : `Copy to ${selectedDayNames.length} days`;

  return (
    <div
      className="absolute right-0 top-[44px] z-30 w-[280px] bg-white border border-[#e2e0e6] rounded-[12px] shadow-[0px_8px_24px_rgba(0,0,0,0.12)] p-[17px] flex flex-col gap-[10px]"
      role="dialog"
      aria-label={`Copy ${sourceDay.label} hours`}
    >
      <div className="flex flex-col gap-[4px]">
        <p className="text-[13.5px] font-semibold text-[#18171d]">
          Copy {sourceDay.label}’s hours to
        </p>
        <p className="text-[12px] text-[#5f5f69] truncate">
          {formatSummary(sourceDay.blocks)}
        </p>
      </div>

      {matchingDays.length > 0 && (
        <div className="rounded-[8px] bg-[#fafaf8] border border-[#f0eeeb] px-[10px] py-[8px] text-[12px] text-[#5f5f69]">
          {matchingDays.map((d) => d.label.slice(0, 3)).join(', ')} already{' '}
          {matchingDays.length === 1 ? 'has' : 'have'} these hours
        </div>
      )}

      <div className="flex flex-col gap-[8px] py-1">
        {otherDays.map((day) => {
          const isMatch = day.enabled && serializeBlocks(day.blocks) === sourceSig;
          const isChecked = selectedKeys.includes(day.key);

          return (
            <button
              key={day.key}
              type="button"
              onClick={() => toggleDay(day.key)}
              className="flex items-center justify-between gap-2 h-[26px] w-full text-left"
            >
              <span className="flex items-center gap-[10px]">
                <span
                  className={`size-[18px] rounded-[4px] border flex items-center justify-center transition-colors ${
                    isChecked || isMatch
                      ? 'bg-[#18171d] border-[#18171d] text-white'
                      : 'bg-white border-[#d5d3db]'
                  }`}
                >
                  {(isChecked || isMatch) && <Check className="size-[12px]" strokeWidth={2.5} />}
                </span>
                <span className="text-[13.5px] text-[#353241]">{day.label}</span>
              </span>

              {isMatch ? (
                <span className="text-[11.5px] text-[#6c6c77]">Same hours</span>
              ) : !day.enabled ? (
                <span className="text-[11.5px] text-[#6c6c77]">Turns it on</span>
              ) : null}
            </button>
          );
        })}
      </div>

      <p className="text-[11.5px] text-[#6c6c77]">
        Replaces the hours on the days you pick.
      </p>

      <div className="flex items-center justify-end gap-[8px] pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="h-[35px] px-[14px] rounded-[8px] border border-[#e2e0e6] bg-white hover:bg-[#fafaf8] text-[13px] font-semibold text-[#18171d]"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={selectedKeys.length === 0}
          onClick={() => onApply(selectedKeys)}
          className={`h-[33px] px-[14px] rounded-[8px] text-[13px] font-semibold transition-colors ${
            selectedKeys.length === 0
              ? 'bg-[#e5e5e8] text-[#a6a6ad]'
              : 'bg-[#18171d] hover:bg-[#2a2933] text-white'
          }`}
        >
          {ctaLabel}
        </button>
      </div>
    </div>
  );
}
