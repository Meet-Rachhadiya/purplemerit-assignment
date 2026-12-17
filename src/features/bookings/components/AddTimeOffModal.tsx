import { AlertTriangle, Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useState } from 'react';
import type { TimeOffOverride } from '../../../types/bookings';

interface AddTimeOffModalProps {
  open: boolean;
  onCancel: () => void;
  onAdd: (override: TimeOffOverride) => void;
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
// October 2026 starts on Thursday (offset 3 from Monday)
const OCT_2026_LEADING_BLANKS = 3;
const OCT_2026_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const ALREADY_OFF_DAYS = new Set([15, 16, 17, 18]);

export function AddTimeOffModal({ open, onCancel, onAdd }: AddTimeOffModalProps) {
  const [rangeStart, setRangeStart] = useState<number>(20);
  const [rangeEnd, setRangeEnd] = useState<number>(22);
  const [note, setNote] = useState('Goa shoot');

  if (!open) return null;

  const minDay = Math.min(rangeStart, rangeEnd);
  const maxDay = Math.max(rangeStart, rangeEnd);
  const dayCount = maxDay - minDay + 1;

  const handleDayClick = (day: number) => {
    if (ALREADY_OFF_DAYS.has(day)) return;
    if (rangeStart !== rangeEnd) {
      setRangeStart(day);
      setRangeEnd(day);
    } else if (day >= rangeStart) {
      setRangeEnd(day);
    } else {
      setRangeStart(day);
    }
  };

  const formatShortDay = (d: number) => {
    const idx = (OCT_2026_LEADING_BLANKS + d - 1) % 7;
    const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return `${names[idx]}, Oct ${d}`;
  };

  const summaryText =
    minDay === maxDay
      ? `${formatShortDay(minDay)} · 1 day off`
      : `${formatShortDay(minDay)} – ${formatShortDay(maxDay)} · ${dayCount} days off`;

  const hasAffectedCalls = minDay <= 22 && maxDay >= 21;

  const handleSubmit = () => {
    onAdd({
      id: `off_${Date.now()}`,
      monthLabel: 'OCT',
      dayRangeLabel: minDay === maxDay ? `${minDay}` : `${minDay}–${maxDay}`,
      note: note.trim() || 'Time off',
      subtitle: 'Unavailable all day',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-time-off-title"
    >
      <div className="w-full max-w-[560px] bg-white rounded-[16px] shadow-[0px_12px_40px_0px_rgba(0,0,0,0.22)] border border-[#e2e0e6] p-6 sm:p-[28px] flex flex-col gap-[18px] my-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-[4px]">
            <h2 id="add-time-off-title" className="text-[20px] font-semibold text-[#18171d]">
              Add time off
            </h2>
            <p className="text-[13.5px] text-[#5f5f69]">
              Block days off, or change your hours on specific dates.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="size-[32px] rounded-[8px] hover:bg-[#fafaf8] flex items-center justify-center text-[#5f5f69]"
          >
            <X className="size-[16px]" />
          </button>
        </div>

        {/* Calendar Box */}
        <div className="border border-[#e2e0e6] rounded-[12px] p-[17px] flex flex-col gap-[10px]">
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              className="p-1 text-[#5f5f69] hover:text-[#18171d]"
            >
              <ChevronLeft className="size-[14px]" />
            </button>
            <span className="text-[14px] font-semibold text-[#18171d]">October 2026</span>
            <button
              type="button"
              aria-label="Next month"
              className="p-1 text-[#5f5f69] hover:text-[#18171d]"
            >
              <ChevronRight className="size-[14px]" />
            </button>
          </div>

          <div className="grid grid-cols-7 text-center text-[12px] font-medium text-[#6c6c77] py-1">
            {WEEKDAYS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {Array.from({ length: OCT_2026_LEADING_BLANKS }).map((_, idx) => (
              <span key={`blank-${idx}`} className="h-[36px]" />
            ))}

            {OCT_2026_DAYS.map((day) => {
              const isAlreadyOff = ALREADY_OFF_DAYS.has(day);
              const isSelected = day >= minDay && day <= maxDay;

              return (
                <button
                  key={day}
                  type="button"
                  disabled={isAlreadyOff}
                  onClick={() => handleDayClick(day)}
                  className={`h-[36px] rounded-[8px] text-[13px] font-medium transition-colors ${
                    isAlreadyOff
                      ? 'bg-[#f1f0ec] text-[#a6a6ad] line-through cursor-not-allowed'
                      : isSelected
                        ? 'bg-[#18171d] text-white'
                        : 'text-[#353241] hover:bg-[#fafaf8]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <p className="text-[12px] text-[#6c6c77] pt-1">
            Oct 15–18 is already off (Travelling)
          </p>
        </div>

        {/* Summary Pill */}
        <div className="h-[37px] px-[12px] rounded-[8px] bg-[#fafaf8] border border-[#f0eeeb] flex items-center gap-[8px] text-[13px] font-medium text-[#18171d]">
          <Calendar className="size-[14px] text-[#5f5f69]" />
          <span>{summaryText}</span>
        </div>

        {/* Note */}
        <div className="flex flex-col gap-[6px]">
          <label htmlFor="time-off-note" className="text-[13px] font-medium text-[#353241]">
            Note for yourself (optional)
          </label>
          <input
            id="time-off-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Goa shoot"
            className="h-[40px] px-[13px] rounded-[8px] border border-[#e2e0e6] focus:border-[#18171d] outline-none text-[14px] text-[#18171d]"
          />
        </div>

        {/* Affected calls warning */}
        {hasAffectedCalls && (
          <div className="rounded-[10px] bg-[#ffe8cc]/45 border border-[#ffe8cc] p-[14px] flex flex-col gap-[8px]">
            <div className="flex items-center gap-[8px] text-[13px] font-semibold text-[#7c4a03]">
              <AlertTriangle className="size-[14px] shrink-0" />
              <span>2 confirmed calls fall on these days</span>
            </div>
            <div className="flex items-center justify-between text-[12.5px] text-[#353241]">
              <span className="font-semibold">Ananya Rao</span>
              <span className="text-[#5f5f69]">Wed, Oct 21 · 6:00 PM · Voice</span>
            </div>
            <div className="flex items-center justify-between text-[12.5px] text-[#353241]">
              <span className="font-semibold">Mamaearth</span>
              <span className="text-[#5f5f69]">Thu, Oct 22 · 2:00 PM · Video</span>
            </div>
            <p className="text-[12px] text-[#5f5f69] pt-1">
              These calls stay booked. If you can’t make them, cancel from the Calls page.
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-[10px] pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="h-[42px] px-[19px] rounded-[8px] border border-[#e2e0e6] bg-white hover:bg-[#fafaf8] text-[14px] font-semibold text-[#18171d]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="h-[40px] px-[18px] rounded-[8px] bg-[#18171d] hover:bg-[#2a2933] text-[14px] font-semibold text-white"
          >
            Add time off
          </button>
        </div>
      </div>
    </div>
  );
}
