import { AlertTriangle, Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useState } from 'react';
import type { TimeOffOverride } from '../../../types/bookings';

interface AddTimeOffModalProps {
  isOpen: boolean;
  existingOverrides: TimeOffOverride[];
  onCancel: () => void;
  onAdd: (override: TimeOffOverride) => void;
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
// October 2026 starts on Thursday (index 3 in Mon-Sun grid)
const OCTOBER_OFFSET = 3;
const OCTOBER_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

export function AddTimeOffModal({
  isOpen,
  existingOverrides,
  onCancel,
  onAdd,
}: AddTimeOffModalProps) {
  const [rangeStart, setRangeStart] = useState<number>(20);
  const [rangeEnd, setRangeEnd] = useState<number>(22);
  const [note, setNote] = useState('Goa shoot');

  if (!isOpen) return null;

  const isDayBlocked = (day: number) =>
    existingOverrides.some((o) => day >= o.startDay && day <= o.endDay);

  const handleDayClick = (day: number) => {
    if (isDayBlocked(day)) return;
    if (rangeStart === rangeEnd && day >= rangeStart) {
      setRangeEnd(day);
    } else {
      setRangeStart(day);
      setRangeEnd(day);
    }
  };

  const start = Math.min(rangeStart, rangeEnd);
  const end = Math.max(rangeStart, rangeEnd);
  const totalDays = end - start + 1;

  const formatSummary = () => {
    const dayNames = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'];
    const startName = dayNames[(start - 1) % 7];
    const endName = dayNames[(end - 1) % 7];
    if (start === end) {
      return `${startName}, Oct ${start} · 1 day off`;
    }
    return `${startName}, Oct ${start} – ${endName}, Oct ${end} · ${totalDays} days off`;
  };

  const hasAffectedCalls = start <= 22 && end >= 21;

  const handleSubmit = () => {
    onAdd({
      id: `off_${Date.now()}`,
      monthLabel: 'OCT',
      daysLabel: start === end ? `${start}` : `${start}–${end}`,
      title: note.trim() || 'Time off',
      subtitle: 'Unavailable all day',
      startDay: start,
      endDay: end,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-timeoff-title"
    >
      <div className="w-full max-w-[560px] bg-white rounded-[16px] shadow-[0px_12px_40px_0px_rgba(0,0,0,0.22)] border border-[#e2e0e6] p-6 sm:p-[28px] flex flex-col gap-[18px]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-[4px]">
            <h2 id="add-timeoff-title" className="text-[20px] font-semibold text-[#18171d]">
              Add time off
            </h2>
            <p className="text-[13px] text-[#5f5f69]">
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
        <div className="border border-[#e2e0e6] rounded-[12px] p-[17px] flex flex-col gap-[8px]">
          <div className="flex items-center justify-between mb-1">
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

          <div className="grid grid-cols-7 text-center">
            {WEEKDAYS.map((wd) => (
              <span key={wd} className="text-[11.5px] font-medium text-[#6c6c77] py-1">
                {wd}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1">
            {Array.from({ length: OCTOBER_OFFSET }).map((_, idx) => (
              <span key={`empty-${idx}`} className="h-[36px]" />
            ))}

            {OCTOBER_DAYS.map((day) => {
              const blocked = isDayBlocked(day);
              const selected = !blocked && day >= start && day <= end;
              return (
                <button
                  key={day}
                  type="button"
                  disabled={blocked}
                  onClick={() => handleDayClick(day)}
                  className={`h-[36px] rounded-[8px] text-[13px] font-medium flex items-center justify-center transition-colors ${
                    blocked
                      ? 'bg-[#f1f0ec] text-[#929292] line-through cursor-not-allowed'
                      : selected
                        ? 'bg-[#18171d] text-white'
                        : 'text-[#18171d] hover:bg-[#fafaf8]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {existingOverrides.length > 0 && (
            <p className="text-[11.5px] text-[#6c6c77] pt-1">
              Oct {existingOverrides[0].daysLabel} is already off ({existingOverrides[0].title})
            </p>
          )}
        </div>

        {/* Summary Pill */}
        <div className="h-[37px] px-[12px] rounded-[8px] bg-[#fafaf8] border border-[#f0eeeb] flex items-center gap-[8px] text-[13px] font-medium text-[#18171d]">
          <Calendar className="size-[14px] text-[#5f5f69]" />
          <span>{formatSummary()}</span>
        </div>

        {/* Note Input */}
        <div className="flex flex-col gap-[6px]">
          <label htmlFor="timeoff-note" className="text-[13px] font-medium text-[#353241]">
            Note for yourself (optional)
          </label>
          <input
            id="timeoff-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Travelling, Goa shoot"
            className="h-[40px] px-[13px] rounded-[8px] border border-[#e2e0e6] focus:border-[#18171d] outline-none text-[14px] text-[#18171d]"
          />
        </div>

        {/* Affected Calls Warning (when range overlaps Oct 21-22) */}
        {hasAffectedCalls && (
          <div className="rounded-[10px] bg-[#ffe8cc]/45 border border-[#ffe8cc] p-[14px] flex flex-col gap-[8px]">
            <div className="flex items-center gap-[8px] text-[13px] font-semibold text-[#7c4a03]">
              <AlertTriangle className="size-[14px] shrink-0" />
              <span>2 confirmed calls fall on these days</span>
            </div>
            <div className="flex flex-col gap-[4px] text-[12.5px] text-[#353241] pl-[22px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">Ananya Rao</span>
                <span className="text-[#5f5f69]">Wed, Oct 21 · 6:00 PM · Voice</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">Mamaearth</span>
                <span className="text-[#5f5f69]">Thu, Oct 22 · 2:00 PM · Video</span>
              </div>
            </div>
            <p className="text-[12px] text-[#5f5f69] pl-[22px]">
              These calls stay booked. If you can’t make them, cancel them from Calls.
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
