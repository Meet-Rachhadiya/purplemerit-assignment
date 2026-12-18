import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Globe,
  Plus,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { CreatorWorkspaceLayout } from '../../../components/layout/CreatorWorkspaceLayout';
import { useAuthSession } from '../../../hooks/useAuthSession';
import type {
  BookingRules,
  DayKey,
  DaySchedule,
  PricingConfig,
  TimeOffOverride,
} from '../../../types/bookings';
import { AddTimeOffModal } from '../components/AddTimeOffModal';
import { CopyHoursPopover } from '../components/CopyHoursPopover';
import { UnsavedChangesModal } from '../components/UnsavedChangesModal';
import {
  INITIAL_PRICING,
  INITIAL_TIME_OFF,
  INITIAL_WEEKLY_SCHEDULE,
  RECOMMENDED_BOOKING_RULES,
} from '../data/mockBookingsData';

type AvailabilityTab = 'availability' | 'pricing';

const TIME_OPTIONS = Array.from({ length: 36 }, (_, index) => {
  const totalMinutes = 6 * 60 + index * 30;
  const hour = Math.floor(totalMinutes / 60);
  const minute = totalMinutes % 60;
  const period = hour < 12 ? 'AM' : 'PM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${String(minute).padStart(2, '0')} ${period}`;
});

function toMinutes(time: string): number {
  const [clock, period] = time.split(' ');
  const [rawHour, rawMinute] = clock.split(':').map(Number);
  const hour = rawHour % 12 + (period === 'PM' ? 12 : 0);
  return hour * 60 + rawMinute;
}

function rangesOverlap(start: number, end: number, otherStart: number, otherEnd: number) {
  return start < otherEnd && otherStart < end;
}

export function AvailabilityPage() {
  const navigate = useNavigate();
  const { user } = useAuthSession();

  const [activeTab, setActiveTab] = useState<AvailabilityTab>('availability');
  const [timezone, setTimezone] = useState('Asia/Kolkata (IST)');

  const [schedules, setSchedules] = useState<DaySchedule[]>(INITIAL_WEEKLY_SCHEDULE);
  const [timeOff, setTimeOff] = useState<TimeOffOverride[]>(INITIAL_TIME_OFF);
  const [rules, setRules] = useState<BookingRules>(RECOMMENDED_BOOKING_RULES);
  const [pricing, setPricing] = useState<PricingConfig>(INITIAL_PRICING);

  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Inline + Add hours (C25)
  const [addingDay, setAddingDay] = useState<DayKey | null>(null);
  const [newStart, setNewStart] = useState('7:00 PM');
  const [newEnd, setNewEnd] = useState('9:00 PM');

  // Popover & Modals
  const [copySourceDay, setCopySourceDay] = useState<DayKey | null>(null);
  const [showTimeOffModal, setShowTimeOffModal] = useState(false);
  const [unsavedPrompt, setUnsavedPrompt] = useState<'leave' | 'tab' | null>(null);
  const [pendingTab, setPendingTab] = useState<AvailabilityTab | null>(null);

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const username = user.profile?.username || 'aanya';

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const handleToggleDay = (day: DayKey) => {
    setSchedules((prev) =>
      prev.map((item) => {
        if (item.day !== day) return item;
        const nextEnabled = !item.enabled;
        return {
          ...item,
          enabled: nextEnabled,
          blocks:
            nextEnabled && item.blocks.length === 0
              ? [{ id: `${day}_${Date.now()}`, start: '10:00 AM', end: '5:00 PM' }]
              : item.blocks,
        };
      })
    );
    setIsDirty(true);
  };

  const handleRemoveBlock = (day: DayKey, blockId: string) => {
    setSchedules((prev) =>
      prev.map((item) =>
        item.day === day
          ? { ...item, blocks: item.blocks.filter((b) => b.id !== blockId) }
          : item
      )
    );
    setIsDirty(true);
  };

  const handleAddInlineBlock = (day: DayKey) => {
    const start = toMinutes(newStart);
    const end = toMinutes(newEnd);
    const blocks = schedules.find((item) => item.day === day)?.blocks ?? [];
    if (
      end <= start ||
      blocks.some((block) => rangesOverlap(start, end, toMinutes(block.start), toMinutes(block.end)))
    ) {
      return;
    }

    setSchedules((prev) =>
      prev.map((item) =>
        item.day === day
          ? {
              ...item,
              enabled: true,
              blocks: [
                ...item.blocks,
                { id: `${day}_${Date.now()}`, start: newStart, end: newEnd },
              ],
            }
          : item
      )
    );
    setAddingDay(null);
    setIsDirty(true);
  };

  const getValidEndOptions = (day: DayKey, startTime: string) => {
    const start = toMinutes(startTime);
    const blocks = schedules.find((item) => item.day === day)?.blocks ?? [];
    return TIME_OPTIONS.filter((option) => {
      const end = toMinutes(option);
      return (
        end > start &&
        blocks.every(
          (block) => !rangesOverlap(start, end, toMinutes(block.start), toMinutes(block.end))
        )
      );
    });
  };

  const isTimeInUse = (day: DayKey, time: string) => {
    const minutes = toMinutes(time);
    const blocks = schedules.find((item) => item.day === day)?.blocks ?? [];
    return blocks.some(
      (block) => minutes >= toMinutes(block.start) && minutes < toMinutes(block.end)
    );
  };

  const handleCopyApply = (targetDays: DayKey[]) => {
    if (!copySourceDay) return;
    const sourceBlocks = schedules.find((s) => s.day === copySourceDay)?.blocks ?? [];
    setSchedules((prev) =>
      prev.map((item) =>
        targetDays.includes(item.day)
          ? {
              ...item,
              enabled: true,
              blocks: sourceBlocks.map((b, idx) => ({
                ...b,
                id: `${item.day}_${Date.now()}_${idx}`,
              })),
            }
          : item
      )
    );
    setCopySourceDay(null);
    setIsDirty(true);
  };

  const handleSave = async (afterSave?: () => void) => {
    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 450));
    setIsSaving(false);
    setIsDirty(false);
    showToast('Changes saved · Your booking page is updated');
    afterSave?.();
  };

  const handleBackClick = () => {
    if (isDirty) {
      setUnsavedPrompt('leave');
    } else {
      navigate('/bookings/calls');
    }
  };

  const handleTabClick = (nextTab: AvailabilityTab) => {
    if (nextTab === activeTab) return;
    if (isDirty && activeTab === 'availability') {
      setPendingTab(nextTab);
      setUnsavedPrompt('tab');
    } else {
      setActiveTab(nextTab);
    }
  };

  const handleCopyBookingLink = async () => {
    try {
      await navigator.clipboard.writeText(`https://creators.app/${username}`);
    } catch {
      // Clipboard fallback
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <CreatorWorkspaceLayout>
      <div className="max-w-[1180px] mx-auto px-4 sm:px-8 lg:px-[40px] pt-[28px] pb-[96px] flex flex-col gap-[24px] relative">
        {/* Back Link (3:6583) */}
        <div>
          <button
            type="button"
            onClick={handleBackClick}
            className="inline-flex items-center gap-[6px] text-[13.5px] font-medium text-[#5f5f69] hover:text-[#18171d]"
          >
            <ArrowLeft className="size-[14px]" />
            <span>Calls</span>
          </button>
        </div>

        {/* Header (3:6586) */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-[4px]">
            <h1 className="text-[26px] sm:text-[28px] font-semibold leading-[31px] text-[#18171d]">
              Manage availability
            </h1>
            <p className="text-[14px] leading-[18px] text-[#5f5f69]">
              Set when fans and brands can book video or voice calls with you.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-[12px]">
            {/* Timezone Selector */}
            <div className="relative h-[39px] border border-[#e2e0e6] rounded-[8px] bg-white px-[12px] flex items-center gap-[8px]">
              <Globe className="size-[14px] text-[#5f5f69] shrink-0" />
              <select
                aria-label="Timezone"
                value={timezone}
                onChange={(e) => {
                  setTimezone(e.target.value);
                  setIsDirty(true);
                }}
                className="appearance-none bg-transparent pr-5 text-[13px] font-medium text-[#18171d] outline-none cursor-pointer"
              >
                <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST)</option>
                <option value="America/New_York (EST)">America/New_York (EST)</option>
                <option value="Europe/London (GMT)">Europe/London (GMT)</option>
              </select>
              <ChevronDown className="size-[12px] text-[#5f5f69] pointer-events-none absolute right-[12px]" />
            </div>

            {/* Save Button (C40: Save changes / Saving…) */}
            <button
              type="button"
              disabled={isSaving || !isDirty}
              onClick={() => handleSave()}
              className={`h-[40px] px-[18px] rounded-[8px] text-[14px] font-semibold transition-colors ${
                isSaving || !isDirty
                  ? 'bg-[#e5e5e8] text-[#a6a6ad]'
                  : 'bg-[#18171d] hover:bg-[#2a2933] text-white'
              }`}
            >
              {isSaving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </header>

        {/* Tabs (Availability | Pricing) */}
        <div className="flex items-center gap-[24px] border-b border-[#f0eeeb]">
          <button
            type="button"
            onClick={() => handleTabClick('availability')}
            className={`pb-[12px] text-[14px] font-semibold border-b-2 transition-colors ${
              activeTab === 'availability'
                ? 'border-[#18171d] text-[#18171d]'
                : 'border-transparent text-[#5f5f69] hover:text-[#18171d]'
            }`}
          >
            Availability
          </button>
          <button
            type="button"
            onClick={() => handleTabClick('pricing')}
            className={`pb-[12px] text-[14px] font-semibold border-b-2 transition-colors ${
              activeTab === 'pricing'
                ? 'border-[#18171d] text-[#18171d]'
                : 'border-transparent text-[#5f5f69] hover:text-[#18171d]'
            }`}
          >
            Pricing
          </button>
        </div>

        {activeTab === 'availability' ? (
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,716px)_360px] gap-[24px] items-start">
            {/* Left: Weekly Hours Card (3:6598) */}
            <section className="bg-white border border-[#e2e0e6] rounded-[12px] p-[25px] flex flex-col gap-[18px]">
              <div className="flex flex-col gap-[4px]">
                <h2 className="text-[16px] font-semibold text-[#18171d]">Weekly hours</h2>
                <p className="text-[13.5px] text-[#5f5f69]">
                  Tag each block with who can book it. Fans and brands only see open slots.
                </p>
              </div>

              <div className="flex flex-col divide-y divide-[#f0eeeb]">
                {schedules.map((item) => (
                  <div
                    key={item.day}
                    className="py-[12px] flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative"
                  >
                    <div className="flex items-center gap-[14px] min-w-[136px]">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={item.enabled}
                        aria-label={`Enable ${item.day}`}
                        onClick={() => handleToggleDay(item.day)}
                        className={`size-[20px] rounded-[5px] border flex items-center justify-center transition-colors shrink-0 ${
                          item.enabled
                            ? 'bg-[#18171d] border-[#18171d] text-white'
                            : 'bg-white border-[#d9d7df]'
                        }`}
                      >
                        {item.enabled && <Check className="size-[13px]" strokeWidth={2.5} />}
                      </button>
                      <span
                        className={`text-[14px] font-medium ${
                          item.enabled ? 'text-[#18171d]' : 'text-[#929292]'
                        }`}
                      >
                        {item.day}
                      </span>
                    </div>

                    {/* Time Blocks */}
                    <div className="flex flex-wrap items-center gap-[8px] flex-1">
                      {!item.enabled || item.blocks.length === 0 ? (
                        <span className="text-[13px] text-[#929292]">Unavailable</span>
                      ) : (
                        item.blocks.map((block) => (
                          <div
                            key={block.id}
                            className="h-[33px] px-[12px] rounded-[8px] border border-[#e2e0e6] bg-[#fafaf8] inline-flex items-center gap-[8px] text-[13px] font-medium text-[#18171d]"
                          >
                            <span>
                              {block.start} – {block.end}
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${block.start} to ${block.end}`}
                              onClick={() => handleRemoveBlock(item.day, block.id)}
                              className="text-[#6c6c77] hover:text-[#18171d]"
                            >
                              <X className="size-[12px]" />
                            </button>
                          </div>
                        ))
                      )}

                      {addingDay === item.day ? (
                        <div className="flex flex-wrap items-center gap-[6px] bg-[#fafaf8] border border-[#18171d] rounded-[8px] px-2 py-1">
                          <select
                            aria-label="Start time"
                            value={newStart}
                            onChange={(e) => {
                              const nextStart = e.target.value;
                              const validEnds = getValidEndOptions(item.day, nextStart);
                              setNewStart(nextStart);
                              if (!validEnds.includes(newEnd)) setNewEnd(validEnds[0] ?? '');
                            }}
                            className="text-[12.5px] bg-transparent outline-none font-medium text-[#18171d]"
                          >
                            {TIME_OPTIONS.map((t) => (
                              <option
                                key={t}
                                value={t}
                                disabled={
                                  isTimeInUse(item.day, t) ||
                                  getValidEndOptions(item.day, t).length === 0
                                }
                              >
                                {t}{isTimeInUse(item.day, t) ? ' · In use' : ''}
                              </option>
                            ))}
                          </select>
                          <span className="text-[12px] text-[#6c6c77]">–</span>
                          <select
                            aria-label="End time"
                            value={newEnd}
                            onChange={(e) => setNewEnd(e.target.value)}
                            className="text-[12.5px] bg-transparent outline-none font-medium text-[#18171d]"
                          >
                            {TIME_OPTIONS.map((t) => (
                              <option
                                key={t}
                                value={t}
                                disabled={!getValidEndOptions(item.day, newStart).includes(t)}
                              >
                                {t}{isTimeInUse(item.day, t) ? ' · In use' : ''}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={!getValidEndOptions(item.day, newStart).includes(newEnd)}
                            onClick={() => handleAddInlineBlock(item.day)}
                            className="px-2 py-0.5 rounded bg-[#18171d] text-white text-[11.5px] font-semibold disabled:bg-[#e5e5e8] disabled:text-[#a6a6ad]"
                          >
                            Add
                          </button>
                          <button
                            type="button"
                            onClick={() => setAddingDay(null)}
                            className="text-[11.5px] text-[#5f5f69] px-1"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Add hours for ${item.day}`}
                          onClick={() => setAddingDay(item.day)}
                          className="size-[30px] rounded-[8px] border border-[#e2e0e6] bg-white hover:bg-[#fafaf8] flex items-center justify-center text-[#353241]"
                        >
                          <Plus className="size-[14px]" />
                        </button>
                      )}
                      {addingDay === item.day && (
                        <span className="basis-full text-[10.5px] text-[#929292]">
                          Times already in your hours are unavailable.
                        </span>
                      )}
                    </div>

                    {/* Copy Button (C26 / C26b) */}
                    <div className="relative self-end sm:self-center">
                      <button
                        type="button"
                        disabled={!item.enabled || item.blocks.length === 0}
                        onClick={() =>
                          setCopySourceDay((curr) => (curr === item.day ? null : item.day))
                        }
                        className={`text-[13px] font-medium ${
                          item.enabled && item.blocks.length > 0
                            ? 'text-[#5f5f69] hover:text-[#18171d]'
                            : 'text-[#c2c0c8] cursor-not-allowed'
                        }`}
                      >
                        Copy
                      </button>

                      {copySourceDay === item.day && (
                        <div className="absolute right-0 top-[30px] z-30">
                          <CopyHoursPopover
                            sourceDay={item.day}
                            schedules={schedules}
                            onCancel={() => setCopySourceDay(null)}
                            onApply={handleCopyApply}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Right Column (3:6706) */}
            <aside className="flex flex-col gap-[16px]">
              {/* Time Off & Overrides Card */}
              <div className="bg-white border border-[#e2e0e6] rounded-[12px] p-[21px] flex flex-col gap-[12px]">
                <h2 className="text-[15px] font-semibold text-[#18171d]">
                  Unavailable days
                </h2>
                <p className="text-[12.5px] text-[#5f5f69]">
                    No one can book you on these days. If your AI agent is on, it still takes brand calls.
                </p>

                {timeOff.map((off) => (
                  <div
                    key={off.id}
                    className="rounded-[10px] bg-[#fafaf8] border border-[#f0eeeb] p-[12px] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-[12px] min-w-0">
                      <div className="w-[44px] flex flex-col items-center justify-center shrink-0">
                        <span className="text-[10px] font-semibold text-[#5f5f69] uppercase">
                          {off.monthLabel}
                        </span>
                        <span className="text-[14px] font-semibold text-[#18171d]">
                          {off.daysLabel}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold text-[#18171d] truncate">
                          {off.title}
                        </p>
                        <p className="text-[12px] text-[#5f5f69] truncate">{off.subtitle}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label={`Remove ${off.title}`}
                      onClick={() => {
                        setTimeOff((prev) => prev.filter((o) => o.id !== off.id));
                        setIsDirty(true);
                      }}
                      className="text-[#6c6c77] hover:text-[#18171d] p-1"
                    >
                      <X className="size-[13px]" />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => setShowTimeOffModal(true)}
                  className="h-[35px] w-full rounded-[8px] border border-[#e2e0e6] bg-white hover:bg-[#fafaf8] text-[13px] font-semibold text-[#18171d] transition-colors"
                >
                  Add unavailable days
                </button>
              </div>

              {/* Booking Rules Card */}
              <div className="bg-white border border-[#e2e0e6] rounded-[12px] p-[21px] flex flex-col gap-[14px]">
                <div>
                  <h2 className="text-[15px] font-semibold text-[#18171d]">Booking rules</h2>
                  <p className="text-[12px] text-[#5f5f69] mt-1">
                    Recommended settings — most creators keep these.
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] text-[#353241]">Break between calls</span>
                  <select
                    aria-label="Break between calls"
                    value={rules.breakMinutes}
                    onChange={(e) => {
                      setRules((r) => ({ ...r, breakMinutes: e.target.value }));
                      setIsDirty(true);
                    }}
                    className="h-[31px] px-[10px] rounded-[6px] border border-[#e2e0e6] bg-white text-[13px] font-medium text-[#18171d]"
                  >
                    <option value="5 min">5 min</option>
                    <option value="15 min">15 min</option>
                    <option value="30 min">30 min</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] text-[#353241]">Notice before a booking</span>
                  <select
                    aria-label="Notice before a booking"
                    value={rules.noticeHours}
                    onChange={(e) => {
                      setRules((r) => ({ ...r, noticeHours: e.target.value }));
                      setIsDirty(true);
                    }}
                    className="h-[31px] px-[10px] rounded-[6px] border border-[#e2e0e6] bg-white text-[13px] font-medium text-[#18171d]"
                  >
                    <option value="6 hours">6 hours</option>
                    <option value="12 hours">12 hours</option>
                    <option value="24 hours">24 hours</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] text-[#353241]">Book up to</span>
                  <select
                    aria-label="Book up to"
                    value={rules.bookAheadDays}
                    onChange={(e) => {
                      setRules((r) => ({ ...r, bookAheadDays: e.target.value }));
                      setIsDirty(true);
                    }}
                    className="h-[31px] px-[10px] rounded-[6px] border border-[#e2e0e6] bg-white text-[13px] font-medium text-[#18171d]"
                  >
                    <option value="14 days ahead">14 days ahead</option>
                    <option value="30 days ahead">30 days ahead</option>
                    <option value="60 days ahead">60 days ahead</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setRules(RECOMMENDED_BOOKING_RULES);
                    setIsDirty(true);
                  }}
                  className="text-[12.5px] font-medium text-[#5f5f69] hover:text-[#18171d] self-start"
                >
                  Reset to recommended
                </button>
              </div>

              {/* Barter Collaborations Card (3:6725) */}
              <div className="bg-white border border-[#e2e0e6] rounded-[12px] p-[21px] flex flex-col gap-[10px]">
                <h2 className="text-[15px] font-semibold text-[#18171d]">
                  Barter collaborations
                </h2>
                <p className="text-[12.5px] leading-[18px] text-[#5f5f69]">
                  Whether brands can offer you a product-exchange deal instead of a paid one —
                  based on your Instagram follower count.
                </p>
                <div className="flex items-center gap-[8px] text-[12.5px] font-medium text-[#18171d]">
                  <span className="size-[8px] rounded-full bg-[#339933] shrink-0" />
                  <span>Available to you — under 10,000 Instagram followers</span>
                </div>
                <p className="text-[12px] leading-[17px] text-[#6c6c77]">
                  AI never takes a barter call, even if your AI agent is on. You’ll handle those
                  yourself.
                </p>
              </div>
            </aside>
          </div>
        ) : (
          /* Pricing Tab */
          <section className="max-w-[716px] bg-white border border-[#e2e0e6] rounded-[12px] p-[25px] flex flex-col gap-[20px]">
            <div>
              <h2 className="text-[16px] font-semibold text-[#18171d]">Call pricing</h2>
              <p className="text-[13.5px] text-[#5f5f69] mt-1">
                Set what fans pay for 1:1 video and voice sessions.
              </p>
            </div>

            <div className="flex flex-col gap-[14px]">
              <div className="rounded-[10px] border border-[#e2e0e6] p-[16px] flex items-center justify-between gap-4">
                <div>
                  <p className="text-[14px] font-semibold text-[#18171d]">
                    Video call · 30 min
                  </p>
                  <p className="text-[12.5px] text-[#5f5f69]">1:1 face-to-face video session</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-[38px] px-3 rounded-[8px] border border-[#e2e0e6] flex items-center gap-1">
                    <span className="text-[14px] text-[#5f5f69]">₹</span>
                    <input
                      type="number"
                      aria-label="Video call price"
                      value={pricing.video30Price}
                      onChange={(e) => {
                        setPricing((p) => ({
                          ...p,
                          video30Price: Number(e.target.value) || 0,
                        }));
                        setIsDirty(true);
                      }}
                      className="w-[72px] text-[14px] font-semibold text-[#18171d] outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-[10px] border border-[#e2e0e6] p-[16px] flex items-center justify-between gap-4">
                <div>
                  <p className="text-[14px] font-semibold text-[#18171d]">
                    Voice call · 15 min
                  </p>
                  <p className="text-[12.5px] text-[#5f5f69]">Quick audio check-in or Q&amp;A</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-[38px] px-3 rounded-[8px] border border-[#e2e0e6] flex items-center gap-1">
                    <span className="text-[14px] text-[#5f5f69]">₹</span>
                    <input
                      type="number"
                      aria-label="Voice call price"
                      value={pricing.voice15Price}
                      onChange={(e) => {
                        setPricing((p) => ({
                          ...p,
                          voice15Price: Number(e.target.value) || 0,
                        }));
                        setIsDirty(true);
                      }}
                      className="w-[72px] text-[14px] font-semibold text-[#18171d] outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Floating Booking Link Bar (3:6732) */}
        <div className="fixed bottom-[20px] right-[24px] z-30 bg-white border border-[#e2e0e6] rounded-[12px] shadow-[0px_8px_24px_rgba(0,0,0,0.1)] px-[14px] py-[8px] flex items-center gap-[10px]">
          <Globe className="size-[16px] text-[#5f5f69] shrink-0" />
          <div className="flex flex-col leading-tight mr-2">
            <span className="text-[11px] text-[#6c6c77]">Your booking page</span>
            <span className="text-[13px] font-medium text-[#18171d]">
              creators.app/{username}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyBookingLink}
            className="h-[34px] px-[12px] rounded-[8px] border border-[#e2e0e6] bg-white hover:bg-[#fafaf8] text-[13px] font-semibold text-[#18171d]"
          >
            {copiedLink ? 'Copied' : 'Copy'}
          </button>
          <a
            href={`https://creator.link/${username}`}
            target="_blank"
            rel="noreferrer"
            className="h-[33px] px-[12px] rounded-[8px] bg-[#18171d] hover:bg-[#2a2933] text-[13px] font-semibold text-white inline-flex items-center gap-[5px]"
          >
            <ArrowUpRight className="size-[14px]" />
            <span>Open</span>
          </a>
        </div>

        {/* C40b Toast */}
        {toastMessage && (
          <div className="fixed bottom-[24px] left-1/2 -translate-x-1/2 z-50 bg-[#18171d] text-white px-4 py-2.5 rounded-[10px] shadow-lg flex items-center gap-2 text-[13px] font-medium">
            <Check className="size-4 text-[#c6ede5]" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>

      {/* C27 Modal */}
      <AddTimeOffModal
        isOpen={showTimeOffModal}
        existingOverrides={timeOff}
        onCancel={() => setShowTimeOffModal(false)}
        onAdd={(override) => {
          setTimeOff((prev) => [...prev, override]);
          setShowTimeOffModal(false);
          setIsDirty(true);
        }}
      />

      {/* C41 & C42 Unsaved Changes Modal */}
      <UnsavedChangesModal
        mode={unsavedPrompt}
        onDiscard={() => {
          setIsDirty(false);
          if (unsavedPrompt === 'leave') {
            setUnsavedPrompt(null);
            navigate('/bookings/calls');
          } else {
            setUnsavedPrompt(null);
            if (pendingTab) setActiveTab(pendingTab);
            setPendingTab(null);
          }
        }}
        onSaveAndContinue={() => {
          if (unsavedPrompt === 'leave') {
            setUnsavedPrompt(null);
            handleSave(() => navigate('/bookings/calls'));
          } else {
            setUnsavedPrompt(null);
            handleSave(() => {
              if (pendingTab) setActiveTab(pendingTab);
              setPendingTab(null);
            });
          }
        }}
        onKeepEditing={() => {
          setUnsavedPrompt(null);
          setPendingTab(null);
        }}
      />
    </CreatorWorkspaceLayout>
  );
}
