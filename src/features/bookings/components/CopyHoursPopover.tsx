import { Check } from 'lucide-react';
import { useState } from 'react';
import type { DayKey, DaySchedule, TimeBlock } from '../../../types/bookings';

interface CopyHoursPopoverProps {
  sourceDay: DayKey;
  schedules: DaySchedule[];
  onCancel: () => void;
  onApply: (targetDays: DayKey[]) => void;
}

function blocksMatch(a: TimeBlock[], b: TimeBlock[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((block, idx) => block.start === b[idx].start && block.end === b[idx].end);
}

function formatBlockSummary(blocks: TimeBlock[]): string {
  if (blocks.length === 0) return 'Unavailable';
  return blocks.map((b) => `${b.start} – ${b.end}`).join(', ');
}

export function CopyHoursPopover({
  sourceDay,
  schedules,
  onCancel,
  onApply,
}: CopyHoursPopoverProps) {
  const sourceSchedule = schedules.find((s) => s.day === sourceDay);
  const sourceBlocks = sourceSchedule?.blocks ?? [];

  const otherDays = schedules.filter((s) => s.day !== sourceDay);
  const matchingDays = otherDays.filter(
    (s) => s.enabled && blocksMatch(s.blocks, sourceBlocks)
  );

  const [selectedDays, setSelectedDays] = useState<DayKey[]>(() =>
    otherDays
      .filter(
        (s) =>
          s.day !== 'Saturday' &&
          s.day !== 'Sunday' &&
          s.enabled &&
          !blocksMatch(s.blocks, sourceBlocks)
      )
      .map((s) => s.day)
  );

  const toggleDay = (day: DayKey) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const applyLabel =
    selectedDays.length === 0
      ? 'Select days'
      : selectedDays.length === 1
        ? `Copy to ${selectedDays[0]}`
        : `Copy to ${selectedDays.length} days`;

  return (
    <div
      role="dialog"
      aria-label={`Copy ${sourceDay}'s hours`}
      className="w-[280px] bg-white border border-[#e2e0e6] rounded-[12px] shadow-[0px_8px_24px_rgba(0,0,0,0.12)] p-[17px] flex flex-col gap-[10px]"
    >
      <div className="flex flex-col gap-[4px]">
        <h3 className="text-[14px] font-semibold text-[#18171d]">
          Copy {sourceDay}’s hours to
        </h3>
        <p className="text-[12px] text-[#5f5f69] truncate">
          {formatBlockSummary(sourceBlocks)}
        </p>
      </div>

      {/* C26b note when some days already match */}
      {matchingDays.length > 0 && (
        <div className="rounded-[8px] bg-[#fafaf8] border border-[#f0eeeb] px-[10px] py-[8px] text-[12px] leading-[16px] text-[#5f5f69]">
          {matchingDays.map((d) => d.day.slice(0, 3)).join(', ')} already{' '}
          {matchingDays.length === 1 ? 'has' : 'have'} these hours.
        </div>
      )}

      <div className="flex flex-col gap-[8px] py-1">
        {otherDays.map((item) => {
          const isSame = item.enabled && blocksMatch(item.blocks, sourceBlocks);
          const checked = selectedDays.includes(item.day);

          return (
            <button
              key={item.day}
              type="button"
              disabled={isSame}
              onClick={() => toggleDay(item.day)}
              className={`h-[26px] w-full flex items-center justify-between text-left ${
                isSame ? 'opacity-60 cursor-default' : 'cursor-pointer'
              }`}
            >
              <span className="flex items-center gap-[10px]">
                <span
                  className={`size-[18px] rounded-[4px] border flex items-center justify-center transition-colors ${
                    checked || isSame
                      ? 'bg-[#18171d] border-[#18171d] text-white'
                      : 'bg-white border-[#d9d7df]'
                  }`}
                >
                  {(checked || isSame) && <Check className="size-[12px]" strokeWidth={2.5} />}
                </span>
                <span className="text-[13.5px] font-medium text-[#18171d]">{item.day}</span>
              </span>

              {isSame ? (
                <span className="text-[11px] text-[#6c6c77]">Same hours</span>
              ) : !item.enabled ? (
                <span className="text-[11px] text-[#6c6c77]">Turns it on</span>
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
          disabled={selectedDays.length === 0}
          onClick={() => onApply(selectedDays)}
          className={`h-[33px] px-[14px] rounded-[8px] text-[13px] font-semibold transition-colors ${
            selectedDays.length === 0
              ? 'bg-[#e5e5e8] text-[#a6a6ad]'
              : 'bg-[#18171d] hover:bg-[#2a2933] text-white'
          }`}
        >
          {applyLabel}
        </button>
      </div>
    </div>
  );
}
