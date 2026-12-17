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
  CallPricingConfig,
  DayKey,
  DaySchedule,
  TimeOffOverride,
} from '../../../types/bookings';
import { AddTimeOffModal } from '../components/AddTimeOffModal';
import { CopyHoursPopover } from '../components/CopyHoursPopover';
import { UnsavedChangesModal } from '../components/UnsavedChangesModal';
import {
  INITIAL_PRICING_CONFIG,
  INITIAL_TIME_OFF,
  INITIAL_WEEKLY_SCHEDULE,
  RECOMMENDED_BOOKING_RULES,
} from '../data/mockBookingsData';

const TIMEZONES = [
  'Asia/Kolkata (IST)',
  'America/New_York (EST)',
  'Europe/London (GMT)',
  'Asia/Singapore (SGT)',
];

const TIME_OPTIONS = [
  '9:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
  '6:00 PM',
  '7:00 PM',
  '8:00 PM',
];

export function AvailabilityPage() {
  const navigate = useNavigate();
  const { user } = useAuthSession();

  const [activeTab, setActiveTab] = useState<'availability' | 'pricing'>('availability');
  const [timezone, setTimezone] = useState(TIMEZONES[0]);
  const [schedule, setSchedule] = useState<DaySchedule[]>(INITIAL_WEEKLY_SCHEDULE);
  const [timeOffList, setTimeOffList] = useState<TimeOffOverride[]>(INITIAL_TIME_OFF);
  const [rules, setRules] = useState<BookingRules>(RECOMMENDED_BOOKING_RULES);
  const [pricing, setPricing] = useState<CallPricingConfig>(INITIAL_PRICING_CONFIG);

  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Inline add hours (C25)
  const [addingDayKey, setAddingDayKey] = useState<DayKey | null>(null);
  const [newStart, setNewStart] = useState('4:00 PM');
  const [newEnd, setNewEnd] = useState('6:00 PM');

  // Popover & Modals (C26/C26b, C27, C41/C42)
  const [copySourceKey, setCopySourceKey] = useState<DayKey | null>(null);
  const [timeOffModalOpen, setTimeOffModalOpen] = useState(false);
  const [unsavedMode, setUnsavedMode] = useState<'leave' | 'switch_tab' | null>(null);

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const username = user.profile?.username || 'aanya';

  const markDirty = () => {
    setIsDirty(true);
    setSavedToast(false);
  };

  const handleToggleDay = (key: DayKey) => {
    setSchedule((prev) =>
      prev.map((day) => {
        if (day.key !== key) return day;
        const nextEnabled = !day.enabled;
        return {
          ...day,
          enabled: nextEnabled,
          blocks:
            nextEnabled && day.blocks.length === 0
              ? [{ id: `${key}_${Date.now()}`, start: '10:00 AM', end: '6:00 PM' }]
              : day.blocks,
        };
      })
    );
    markDirty();
  };

  const handleRemoveBlock = (dayKey: DayKey, blockId: string) => {
    setSchedule((prev) =>
      prev.map((day) =>
        day.key === dayKey
          ? { ...day, blocks: day.blocks.filter((b) => b.id !== blockId) }
          : day
      )
    );
    markDirty();
  };

  const handleConfirmAddHours = (dayKey: DayKey) => {
    setSchedule((prev) =>
      prev.map((day) =>
        day.key === dayKey
          ? {
              ...day,
              enabled: true,
              blocks: [
                ...day.blocks,
                { id: `${dayKey}_${Date.now()}`, start: newStart, end: newEnd },
              ],
            }
          : day
      )
    );
    setAddingDayKey(null);
    markDirty();
  };

  const handleApplyCopy = (sourceDay: DaySchedule, targetKeys: DayKey[]) => {
    setSchedule((prev) =>
      prev.map((day) => {
        if (!targetKeys.includes(day.key)) return day;
        return {
          ...day,
          enabled: sourceDay.blocks.length > 0,
          blocks: sourceDay.blocks.map((b, idx) => ({
            ...b,
            id: `${day.key}_copy_${Date.now()}_${idx}`,
          })),
        };
      })
    );
    setCopySourceKey(null);
    markDirty();
  };

  const handleSaveChanges = (afterSave?: () => void) => {
    setIsSaving(true);
    window.setTimeout(() => {
      setIsSaving(false);
      setIsDirty(false);
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 3500);
      afterSave?.();
    }, 450);
  };

  const handleBackClick = () => {
    if (isDirty) {
      setUnsavedMode('leave');
    } else {
      navigate('/bookings/calls');
    }
  };

  const handleTabClick = (nextTab: 'availability' | 'pricing') => {
    if (nextTab === activeTab) return;
    if (activeTab === 'availability' && isDirty) {
      setUnsavedMode('switch_tab');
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
      <div className="max-w-[1180px] mx-auto px-4 sm:px-8 lg:px-[40px] py-[28px] pb-[100px] flex flex-col gap-[24px]">
        {/* Back Row (3:6583) */}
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
            <div className="relative">
              <Globe className="size-[14px] text-[#5f5f69] absolute left-[13px] top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={timezone}
                onChange={(e) => {
                  setTimezone(e.target.value);
                  markDirty();
                }}
                aria-label="Timezone"
                className="h-[39px] pl-[34px] pr-[30px] rounded-[8px] border border-[#e2e0e6] bg-white text-[13px] font-medium text-[#18171d] appearance-none cursor-pointer outline-none"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
              <ChevronDown className="size-[12px] text-[#5f5f69] absolute right-[12px] top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <button
              type="button"
              onClick={() => handleSaveChanges()}
              disabled={isSaving}
              className="h-[40px] px-[18px] rounded-[8px] bg-[#18171d] hover:bg-[#2a2933] disabled:opacity-60 text-[14px] font-semibold text-white transition-colors"
            >
              {isSaving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </header>

        {/* Tabs */}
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
            {/* Left Column: Weekly hours (3:6598) */}
            <section className="bg-white border border-[#e2e0e6] rounded-[12px] p-[25px] flex flex-col gap-[18px]">
              <div className="flex flex-col gap-[4px]">
                <h2 className="text-[17px] font-semibold text-[#18171d]">Weekly hours</h2>
                <p className="text-[13px] leading-[18px] text-[#5f5f69]">
                  Tag each block with who can book it. Brands and fans see only the slots open to
                  them.
                </p>
              </div>

              <div className="divide-y divide-[#f0eeeb]">
                {schedule.map((day) => (
                  <div
                    key={day.key}
                    className="py-[12px] flex flex-col gap-[10px] relative"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-[16px] min-w-[140px]">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={day.enabled}
                          aria-label={`Toggle ${day.label}`}
                          onClick={() => handleToggleDay(day.key)}
                          className={`size-[20px] rounded-[5px] border flex items-center justify-center transition-colors ${
                            day.enabled
                              ? 'bg-[#18171d] border-[#18171d] text-white'
                              : 'bg-white border-[#d5d3db]'
                          }`}
                        >
                          {day.enabled && <Check className="size-[13px]" strokeWidth={2.5} />}
                        </button>
                        <span
                          className={`text-[14px] font-medium ${
                            day.enabled ? 'text-[#18171d]' : 'text-[#6c6c77]'
                          }`}
                        >
                          {day.label}
                        </span>
                      </div>

                      <div className="flex-1 flex flex-wrap items-center gap-[8px]">
                        {day.enabled ? (
                          <>
                            {day.blocks.map((block) => (
                              <span
                                key={block.id}
                                className="h-[33px] pl-[13px] pr-[8px] rounded-[8px] border border-[#e2e0e6] bg-[#fafaf8] text-[13px] text-[#18171d] inline-flex items-center gap-[6px]"
                              >
                                <span>
                                  {block.start} – {block.end}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Remove ${block.start} to ${block.end}`}
                                  onClick={() => handleRemoveBlock(day.key, block.id)}
                                  className="text-[#6c6c77] hover:text-[#18171d]"
                                >
                                  <X className="size-[12px]" />
                                </button>
                              </span>
                            ))}
                            <button
                              type="button"
                              aria-label={`Add hours for ${day.label}`}
                              onClick={() =>
                                setAddingDayKey((curr) =>
                                  curr === day.key ? null : day.key
                                )
                              }
                              className="size-[30px] rounded-[8px] border border-[#e2e0e6] bg-white hover:bg-[#fafaf8] flex items-center justify-center text-[#353241]"
                            >
                              <Plus className="size-[14px]" />
                            </button>
                          </>
                        ) : (
                          <span className="text-[13px] text-[#6c6c77]">Unavailable</span>
                        )}
                      </div>

                      {day.enabled && (
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() =>
                              setCopySourceKey((curr) =>
                                curr === day.key ? null : day.key
                              )
                            }
                            className="text-[13px] font-medium text-[#5f5f69] hover:text-[#18171d]"
                          >
                            Copy
                          </button>

                          {copySourceKey === day.key && (
                            <CopyHoursPopover
                              sourceDay={day}
                              allDays={schedule}
                              onCancel={() => setCopySourceKey(null)}
                              onApply={(targets) => handleApplyCopy(day, targets)}
                            />
                          )}
                        </div>
                      )}
                    </div>

                    {/* Inline + Add hours row (C25) */}
                    {addingDayKey === day.key && (
                      <div className="sm:pl-[156px] flex flex-wrap items-center gap-[8px]">
                        <select
                          value={newStart}
                          onChange={(e) => setNewStart(e.target.value)}
                          className="h-[32px] px-2 rounded-[6px] border border-[#e2e0e6] text-[12.5px] bg-white"
                        >
                          {TIME_OPTIONS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <span className="text-[12px] text-[#6c6c77]">to</span>
                        <select
                          value={newEnd}
                          onChange={(e) => setNewEnd(e.target.value)}
                          className="h-[32px] px-2 rounded-[6px] border border-[#e2e0e6] text-[12.5px] bg-white"
                        >
                          {TIME_OPTIONS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleConfirmAddHours(day.key)}
                          className="h-[32px] px-3 rounded-[6px] bg-[#18171d] text-white text-[12.5px] font-semibold"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => setAddingDayKey(null)}
                          className="h-[32px] px-2.5 rounded-[6px] text-[12.5px] text-[#5f5f69] hover:text-[#18171d]"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Right Column */}
            <aside className="flex flex-col gap-[16px]">
              {/* Time off & overrides (3:6696) */}
              <div className="bg-white border border-[#e2e0e6] rounded-[12px] p-[21px] flex flex-col gap-[14px]">
                <div className="flex flex-col gap-[4px]">
                  <h2 className="text-[16px] font-semibold text-[#18171d]">
                    Time off &amp; overrides
                  </h2>
                  <p className="text-[12.5px] text-[#5f5f69]">
                    Block specific dates when you&apos;re away or travelling.
                  </p>
                </div>

                <div className="flex flex-col gap-[8px]">
                  {timeOffList.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-[10px] border border-[#e2e0e6] bg-[#fafaf8] px-[12px] py-[10px] flex items-center justify-between gap-[10px]"
                    >
                      <div className="flex items-center gap-[12px] min-w-0">
                        <div className="w-[44px] text-center shrink-0">
                          <p className="text-[10px] font-semibold text-[#5f5f69] uppercase">
                            {item.monthLabel}
                          </p>
                          <p className="text-[14px] font-semibold text-[#18171d]">
                            {item.dayRangeLabel}
                          </p>
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-semibold text-[#18171d] truncate">
                            {item.note}
                          </p>
                          <p className="text-[12px] text-[#5f5f69]">{item.subtitle}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.note}`}
                        onClick={() => {
                          setTimeOffList((prev) => prev.filter((o) => o.id !== item.id));
                          markDirty();
                        }}
                        className="text-[#6c6c77] hover:text-[#18171d] p-1"
                      >
                        <X className="size-[13px]" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setTimeOffModalOpen(true)}
                  className="h-[35px] w-full rounded-[8px] border border-[#e2e0e6] bg-white hover:bg-[#fafaf8] text-[13px] font-semibold text-[#18171d]"
                >
                  Add time off or override
                </button>
              </div>

              {/* Booking rules (3:6706) */}
              <div className="bg-white border border-[#e2e0e6] rounded-[12px] p-[21px] flex flex-col gap-[14px]">
                <div className="flex flex-col gap-[4px]">
                  <h2 className="text-[16px] font-semibold text-[#18171d]">Booking rules</h2>
                  <p className="text-[12.5px] text-[#5f5f69]">
                    Recommended settings — most creators keep these.
                  </p>
                </div>

                <div className="flex flex-col gap-[12px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] text-[#353241]">Break between calls</span>
                    <select
                      value={rules.breakMinutes}
                      onChange={(e) => {
                        setRules((r) => ({ ...r, breakMinutes: e.target.value }));
                        markDirty();
                      }}
                      className="h-[31px] px-2.5 rounded-[6px] border border-[#e2e0e6] bg-white text-[12.5px] font-medium text-[#18171d]"
                    >
                      <option value="10 min">10 min</option>
                      <option value="15 min">15 min</option>
                      <option value="30 min">30 min</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] text-[#353241]">Notice before a booking</span>
                    <select
                      value={rules.noticeHours}
                      onChange={(e) => {
                        setRules((r) => ({ ...r, noticeHours: e.target.value }));
                        markDirty();
                      }}
                      className="h-[31px] px-2.5 rounded-[6px] border border-[#e2e0e6] bg-white text-[12.5px] font-medium text-[#18171d]"
                    >
                      <option value="12 hours">12 hours</option>
                      <option value="24 hours">24 hours</option>
                      <option value="48 hours">48 hours</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] text-[#353241]">Book up to</span>
                    <select
                      value={rules.bookAheadDays}
                      onChange={(e) => {
                        setRules((r) => ({ ...r, bookAheadDays: e.target.value }));
                        markDirty();
                      }}
                      className="h-[31px] px-2.5 rounded-[6px] border border-[#e2e0e6] bg-white text-[12.5px] font-medium text-[#18171d]"
                    >
                      <option value="14 days ahead">14 days ahead</option>
                      <option value="30 days ahead">30 days ahead</option>
                      <option value="60 days ahead">60 days ahead</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setRules(RECOMMENDED_BOOKING_RULES);
                    markDirty();
                  }}
                  className="text-[12.5px] font-medium text-[#5f5f69] hover:text-[#18171d] self-start"
                >
                  Reset to recommended
                </button>
              </div>

              {/* Barter collaborations (3:6725) */}
              <div className="bg-white border border-[#e2e0e6] rounded-[12px] p-[21px] flex flex-col gap-[10px]">
                <h2 className="text-[16px] font-semibold text-[#18171d]">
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
              <h2 className="text-[17px] font-semibold text-[#18171d]">Call pricing</h2>
              <p className="text-[13px] text-[#5f5f69]">
                Set your rates for 1:1 fan calls and brand discovery calls.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-[14px]">
              <label className="flex flex-col gap-[6px]">
                <span className="text-[13px] font-medium text-[#353241]">Video · 30 min (₹)</span>
                <input
                  type="number"
                  value={pricing.video30Inr}
                  onChange={(e) => {
                    setPricing((p) => ({ ...p, video30Inr: Number(e.target.value) || 0 }));
                    markDirty();
                  }}
                  className="h-[42px] px-3 rounded-[8px] border border-[#e2e0e6] text-[14px] text-[#18171d]"
                />
              </label>

              <label className="flex flex-col gap-[6px]">
                <span className="text-[13px] font-medium text-[#353241]">Voice · 15 min (₹)</span>
                <input
                  type="number"
                  value={pricing.voice15Inr}
                  onChange={(e) => {
                    setPricing((p) => ({ ...p, voice15Inr: Number(e.target.value) || 0 }));
                    markDirty();
                  }}
                  className="h-[42px] px-3 rounded-[8px] border border-[#e2e0e6] text-[14px] text-[#18171d]"
                />
              </label>

              <label className="flex flex-col gap-[6px]">
                <span className="text-[13px] font-medium text-[#353241]">Brand collab (₹)</span>
                <input
                  type="number"
                  value={pricing.brandCollabInr}
                  onChange={(e) => {
                    setPricing((p) => ({ ...p, brandCollabInr: Number(e.target.value) || 0 }));
                    markDirty();
                  }}
                  className="h-[42px] px-3 rounded-[8px] border border-[#e2e0e6] text-[14px] text-[#18171d]"
                />
              </label>
            </div>
          </section>
        )}

        {/* Floating Booking Link Bar (3:6732) */}
        <div className="fixed bottom-[20px] right-[24px] z-30 bg-white border border-[#e2e0e6] rounded-[12px] shadow-[0px_8px_24px_rgba(0,0,0,0.1)] px-[14px] py-[9px] flex items-center gap-[12px]">
          <Globe className="size-[16px] text-[#5f5f69] shrink-0 hidden sm:block" />
          <div className="flex flex-col leading-tight pr-2">
            <span className="text-[11px] text-[#6c6c77]">Your booking page</span>
            <span className="text-[13px] font-semibold text-[#18171d]">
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

          <button
            type="button"
            onClick={() => navigate('/onboarding/website')}
            className="h-[33px] px-[12px] rounded-[8px] bg-[#18171d] hover:bg-[#2a2933] text-[13px] font-semibold text-white inline-flex items-center gap-[5px]"
          >
            <ArrowUpRight className="size-[13px]" />
            <span>Open</span>
          </button>
        </div>

        {/* C40b Changes Saved Toast */}
        {savedToast && (
          <div className="fixed bottom-[24px] left-1/2 -translate-x-1/2 z-50 bg-[#18171d] text-white px-4 py-2.5 rounded-[10px] shadow-lg flex items-center gap-2 text-[13px] font-medium">
            <Check className="size-4 text-[#c6ede5]" />
            <span>Changes saved · Your booking page is updated</span>
          </div>
        )}
      </div>

      {/* C27 Add Time Off Modal */}
      <AddTimeOffModal
        open={timeOffModalOpen}
        onCancel={() => setTimeOffModalOpen(false)}
        onAdd={(override) => {
          setTimeOffList((prev) => [...prev, override]);
          setTimeOffModalOpen(false);
          markDirty();
        }}
      />

      {/* C41 / C42 Unsaved Changes Modal */}
      <UnsavedChangesModal
        mode={unsavedMode}
        onDiscard={() => {
          const mode = unsavedMode;
          setIsDirty(false);
          setUnsavedMode(null);
          if (mode === 'leave') {
            navigate('/bookings/calls');
          } else {
            setActiveTab('pricing');
          }
        }}
        onSaveAndContinue={() => {
          const mode = unsavedMode;
          setUnsavedMode(null);
          handleSaveChanges(() => {
            if (mode === 'leave') {
              navigate('/bookings/calls');
            } else {
              setActiveTab('pricing');
            }
          });
        }}
        onKeepEditing={() => setUnsavedMode(null)}
      />
    </CreatorWorkspaceLayout>
  );
}
