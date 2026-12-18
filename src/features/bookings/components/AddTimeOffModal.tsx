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
const getMonthOffset = (date: Date) =>
  (new Date(date.getFullYear(), date.getMonth(), 1).getDay() + 6) % 7;

export function AddTimeOffModal({
  isOpen,
  existingOverrides,
  onCancel,
  onAdd,
}: AddTimeOffModalProps) {
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(2026, 9, 1));
  const [rangeStart, setRangeStart] = useState<number>(20);
  const [rangeEnd, setRangeEnd] = useState<number>(22);
  const [note, setNote] = useState('Goa shoot');

  if (!isOpen) return null;

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const monthLabel = visibleMonth.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthOverrides = existingOverrides.filter(
    (override) => override.monthLabel === monthLabel && override.year === year
  );
  const isDayBlocked = (day: number) =>
    monthOverrides.some((override) => day >= override.startDay && day <= override.endDay);

  const handleDayClick = (day: number) => {
    if (isDayBlocked(day)) return;
    const start = rangeStart === rangeEnd ? Math.min(rangeStart, day) : Math.min(rangeStart, day);
    const end = rangeStart === rangeEnd ? Math.max(rangeStart, day) : Math.max(rangeEnd, day);
    const crossesExistingTimeOff = monthOverrides.some(
      (override) => start <= override.endDay && override.startDay <= end
    );
    if (crossesExistingTimeOff) return;

    if (rangeStart === rangeEnd) {
      setRangeStart(day);
      setRangeEnd(day >= rangeStart ? day : rangeStart);
    } else if (day < rangeStart) {
      setRangeStart(day);
    } else {
      setRangeEnd(day);
    }
  };

  const start = Math.min(rangeStart, rangeEnd);
  const end = Math.max(rangeStart, rangeEnd);
  const totalDays = end - start + 1;

  const formatSummary = () => {
    const startLabel = new Date(year, month, start).toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric',
    });
    const endLabel = new Date(year, month, end).toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric',
    });
    if (start === end) {
      return `${startLabel} · 1 day unavailable`;
    }
    return `${startLabel} – ${endLabel} · ${totalDays} days unavailable`;
  };

  const hasAffectedCalls = year === 2026 && month === 9 && start <= 22 && end >= 21;

  const handleSubmit = () => {
    onAdd({
      id: `off_${Date.now()}`,
      monthLabel,
      year,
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
              Add unavailable days
            </h2>
            <p className="text-[13px] text-[#5f5f69]">
              Pick the days you&apos;re not available. No one can book you on these days.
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
              onClick={() => {
                setVisibleMonth(
                  (current) => new Date(current.getFullYear(), current.getMonth() - 1, 1)
                );
                setRangeStart(1);
                setRangeEnd(1);
              }}
              aria-label="Previous month"
              className="p-1 text-[#5f5f69] hover:text-[#18171d]"
            >
              <ChevronLeft className="size-[14px]" />
            </button>
            <span className="text-[14px] font-semibold text-[#18171d]">
              {visibleMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
            <button
              type="button"
              onClick={() => {
                setVisibleMonth(
                  (current) => new Date(current.getFullYear(), current.getMonth() + 1, 1)
                );
                setRangeStart(1);
                setRangeEnd(1);
              }}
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
            {Array.from({ length: getMonthOffset(visibleMonth) }).map((_, idx) => (
              <span key={`empty-${idx}`} className="h-[36px]" />
            ))}

            {Array.from({ length: daysInMonth }, (_, idx) => idx + 1).map((day) => {
              const blocked = isDayBlocked(day);
              const inSelectedRange = !blocked && day >= start && day <= end;
              const selectedEndpoint = inSelectedRange && (day === start || day === end);
              const selectedInterior = inSelectedRange && day > start && day < end;
              return (
                <button
                  key={day}
                  type="button"
                  disabled={blocked}
                  onClick={() => handleDayClick(day)}
                  className={`h-[36px] rounded-[8px] text-[13px] font-medium flex items-center justify-center transition-colors ${
                    blocked
                      ? 'bg-[#f1f0ec] text-[#929292] line-through cursor-not-allowed'
                      : selectedEndpoint
                        ? 'bg-[#18171d] text-white'
                        : selectedInterior
                          ? 'bg-[#f1f0ec] text-[#18171d]'
                        : 'text-[#18171d] hover:bg-[#fafaf8]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {monthOverrides.length > 0 && (
            <p className="text-[11.5px] text-[#6c6c77] pt-1">
              {visibleMonth.toLocaleDateString('en-US', { month: 'short' })}{' '}
              {monthOverrides.map((override) => override.daysLabel).join(', ')} is already unavailable
              ({monthOverrides.map((override) => override.title).join(', ')})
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
              These calls stay booked. If you can&apos;t make them, cancel them from Upcoming —
              they&apos;ll get your booking link to pick another time.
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
            Add unavailable days
          </button>
        </div>
      </div>
    </div>
  );
}
