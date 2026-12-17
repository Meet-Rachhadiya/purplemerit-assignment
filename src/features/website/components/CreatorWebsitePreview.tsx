import {
  BadgeCheck,
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Image as ImageIcon,
  Lock,
  Pin,
  Play,
  Pause,
  Send,
  Sparkles,
  Video,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import sampleAvatar from '../../../assets/figma/sample-avatar.png';
import type { WebsiteAppearance } from '../../../types/auth';
import { FONT_OPTIONS, THEME_COLOR_PRESETS } from '../constants/themeOptions';

interface CreatorWebsitePreviewProps {
  creatorName: string;
  username: string;
  avatarUrl?: string;
  appearance: WebsiteAppearance;
}

type PostFilter = 'all' | 'members' | 'public';

const HIGHLIGHTS = ['Yoga', 'Recipes', 'Studio', 'Q&A', 'Travel', 'Tips'];

const ANNOUNCEMENTS = [
  {
    eyebrow: 'UPCOMING EVENT',
    title: 'Live Q&A: Building a Slow Morning Routine',
    date: 'Sun, Aug 24 · 7:00 PM',
  },
  {
    eyebrow: 'NEW SERIES',
    title: '14-Day Mindful Mobility Challenge',
    date: 'Starts Mon, Sep 1 · Members',
  },
  {
    eyebrow: 'WORKSHOP',
    title: 'Breathwork & Recovery Session',
    date: 'Sat, Sep 6 · 10:00 AM',
  },
];

const AUDIO_BARS = [
  3.3, 11, 15.2, 13.7, 7.3, 7.5, 13.8, 15.2, 10.9, 3.5, 11.2, 15.2, 13.6, 7.2, 7.7, 13.9,
  15.1, 10.8, 3.7, 11.4, 15.3, 13.5, 7.0, 7.9, 14.0, 15.1, 10.6, 3.9, 11.5, 15.3, 13.4,
  6.8, 8.1, 14.1,
];

export function CreatorWebsitePreview({
  creatorName,
  username,
  avatarUrl,
  appearance,
}: CreatorWebsitePreviewProps) {
  const [activeNav, setActiveNav] = useState<'home' | 'exclusive'>('home');
  const [postFilter, setPostFilter] = useState<PostFilter>('all');
  const [bioExpanded, setBioExpanded] = useState(false);
  const [textPostExpanded, setTextPostExpanded] = useState(false);
  const [selectedPoll, setSelectedPoll] = useState<'hiit' | 'yoga' | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [reminderSet, setReminderSet] = useState(false);

  const theme =
    THEME_COLOR_PRESETS.find((t) => t.id === appearance.color) ?? THEME_COLOR_PRESETS[0];
  const fontOption =
    FONT_OPTIONS.find((f) => f.id === appearance.font) ?? FONT_OPTIONS[0];

  const hiitPct = selectedPoll === 'hiit' ? 64 : selectedPoll === 'yoga' ? 60 : 62;
  const yogaPct = 100 - hiitPct;

  const activeSlide = ANNOUNCEMENTS[announcementIdx];

  const showPublic = postFilter === 'all' || postFilter === 'public';
  const showMembers = postFilter === 'all' || postFilter === 'members';

  return (
    <div className="w-full bg-white border border-[#e2e0e6] rounded-[16px] shadow-[0px_4px_12px_0px_rgba(0,0,0,0.08)] overflow-hidden">
      {/* Browser Chrome Bar */}
      <div className="h-[44px] bg-[#fafaf8] border-b border-[#e2e0e6] px-[16px] flex items-center gap-[16px]">
        <div className="flex items-center gap-[8px] shrink-0">
          <span className="size-[8px] rounded-full bg-[#d9d7df]" />
          <span className="size-[8px] rounded-full bg-[#d9d7df]" />
          <span className="size-[8px] rounded-full bg-[#d9d7df]" />
        </div>

        <div className="h-[25px] px-[12px] rounded-[6px] bg-white border border-[#e2e0e6] flex items-center">
          <span className="text-[12px] leading-[15px] text-[#5f5f69] font-normal">
            creators.app/{username}
          </span>
        </div>
      </div>

      {/* Embedded 1a — Creator Website Home (Desktop) */}
      <div
        className="h-[680px] sm:h-[719px] overflow-y-auto bg-white text-[#353241]"
        style={{ fontFamily: fontOption.cssFamily }}
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 h-[40px] px-4 sm:px-[22px] bg-white/95 backdrop-blur-sm border-b border-[#f0eeeb] flex items-center justify-between">
          <div className="flex items-center gap-[18px] h-full">
            <button
              type="button"
              onClick={() => setActiveNav('home')}
              className="relative h-full flex items-center text-[11px] font-medium text-[#353241]"
            >
              Home
              {activeNav === 'home' && (
                <span
                  className="absolute bottom-[6px] left-0 right-0 h-[1.5px] rounded-full"
                  style={{ backgroundColor: theme.primary }}
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveNav('exclusive');
                setPostFilter('members');
              }}
              className="relative h-full flex items-center text-[11px] font-medium text-[#5f5f69] hover:text-[#353241]"
            >
              Exclusive
              {activeNav === 'exclusive' && (
                <span
                  className="absolute bottom-[6px] left-0 right-0 h-[1.5px] rounded-full"
                  style={{ backgroundColor: theme.primary }}
                />
              )}
            </button>
          </div>

          <div className="flex items-center gap-[8px]">
            <span className="text-[10px] font-medium text-[#5f5f69] px-1">Log In</span>
            <button
              type="button"
              className="h-[24px] px-[10px] rounded-[6px] text-[10px] font-semibold text-white transition-colors"
              style={{ backgroundColor: theme.primary }}
            >
              Join
            </button>
            <button
              type="button"
              aria-label="Share site"
              className="size-[20px] flex items-center justify-center text-[#5f5f69] hover:text-[#353241]"
            >
              <Send className="size-[10px]" />
            </button>
          </div>
        </div>

        {/* 3-Column Body */}
        <div className="px-4 sm:px-[36px] py-[20px] grid grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)_165px] gap-[14px] items-start">
          {/* Column 1 · Profile */}
          <aside className="flex flex-col gap-[16px]">
            <div className="rounded-[12px] border border-[#f0eeeb] overflow-hidden bg-white">
              <div
                className="h-[190px] w-full relative flex items-center justify-center"
                style={{ background: theme.heroGradient }}
              >
                <img
                  src={avatarUrl || sampleAvatar}
                  alt={creatorName}
                  className="size-full object-cover opacity-90"
                />
              </div>

              <div className="px-[12px] pb-[14px] -mt-[28px] relative flex flex-col items-center text-center">
                <div className="size-[56px] rounded-full border-[2.5px] border-white overflow-hidden bg-[#d9d9d9] shadow-sm">
                  <img
                    src={avatarUrl || sampleAvatar}
                    alt={creatorName}
                    className="size-full object-cover"
                  />
                </div>

                <div className="mt-[6px] flex items-center gap-[4px]">
                  <span className="text-[13px] font-semibold text-[#353241]">
                    {creatorName}
                  </span>
                  <BadgeCheck
                    className="size-[11px] shrink-0"
                    style={{ color: theme.primary }}
                  />
                </div>

                <p className="mt-[6px] text-[9.5px] leading-[13.5px] text-[#5f5f69]">
                  Yoga teacher &amp; wellness coach · slow living advocate. Sharing what&apos;s
                  helping me build a life that feels good, one mindful step at a time{' '}
                  {bioExpanded &&
                    '— weekly mobility flows, journal prompts, and behind-the-scenes studio notes. '}
                  <button
                    type="button"
                    onClick={() => setBioExpanded((p) => !p)}
                    className="font-semibold text-[#353241]"
                  >
                    {bioExpanded ? 'show less' : 'see more'}
                  </button>
                </p>

                <div className="mt-[10px] grid grid-cols-2 gap-[6px] w-full">
                  <button
                    type="button"
                    className="h-[26px] rounded-[6px] text-[10px] font-semibold text-white"
                    style={{ backgroundColor: theme.primary }}
                  >
                    Send Enquiry
                  </button>
                  <button
                    type="button"
                    className="h-[26px] rounded-[6px] border border-[#e2e0e6] bg-[#fafaf8] text-[10px] font-semibold text-[#353241] inline-flex items-center justify-center gap-1"
                  >
                    <span>Connect</span>
                    <ChevronDown className="size-[9px]" />
                  </button>
                </div>
              </div>
            </div>

            {/* Highlights */}
            <div className="px-[4px]">
              <p className="text-[10.5px] font-semibold text-[#353241] mb-[8px]">Highlights</p>
              <div className="grid grid-cols-6 gap-[4px]">
                {HIGHLIGHTS.map((item) => (
                  <div key={item} className="flex flex-col items-center gap-[3px]">
                    <div
                      className="size-[30px] rounded-full border p-[2px] flex items-center justify-center"
                      style={{ borderColor: theme.primary, backgroundColor: theme.softBg }}
                    >
                      <span
                        className="size-full rounded-full block"
                        style={{ background: theme.heroGradient }}
                      />
                    </div>
                    <span className="text-[7.5px] text-[#5f5f69] truncate max-w-full">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Column 2 · Posts Feed */}
          <section className="flex flex-col gap-[10px] min-w-0">
            {/* Content Filter Row */}
            <div className="flex items-center gap-[6px]">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'members', label: 'Members Only' },
                  { id: 'public', label: 'Public' },
                ] as const
              ).map((tab) => {
                const active = postFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPostFilter(tab.id)}
                    className="h-[21px] px-[9px] rounded-full text-[9.5px] font-medium transition-colors"
                    style={
                      active
                        ? { backgroundColor: '#18171d', color: '#ffffff' }
                        : { backgroundColor: '#f1f0ec', color: '#5f5f69' }
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <p className="text-[10px] font-medium text-[#5f5f69]">Recent</p>

            {/* Post 1: Carousel / Multi-Image Grid 7 images */}
            {showPublic && (
              <article className="flex flex-col gap-[6px] pb-[10px] border-b border-[#f0eeeb]">
                <div className="flex items-center gap-[6px] text-[8.5px] text-[#6c6c77]">
                  <span className="inline-flex items-center gap-[3px] font-medium text-[#353241]">
                    <Pin className="size-[8px]" /> Pinned
                  </span>
                  <span>1h ago</span>
                </div>
                <div className="grid grid-cols-[1.45fr_1fr] gap-[3px] h-[160px] rounded-[8px] overflow-hidden">
                  <div className="bg-[#ededed] flex items-center justify-center">
                    <ImageIcon className="size-[14px] text-[#929292]" />
                  </div>
                  <div className="grid grid-cols-2 grid-rows-2 gap-[3px]">
                    <div className="bg-[#e9e9e9] flex items-center justify-center">
                      <ImageIcon className="size-[11px] text-[#929292]" />
                    </div>
                    <div className="bg-[#e9e9e9] flex items-center justify-center">
                      <ImageIcon className="size-[11px] text-[#929292]" />
                    </div>
                    <div className="bg-[#e9e9e9] flex items-center justify-center">
                      <ImageIcon className="size-[11px] text-[#929292]" />
                    </div>
                    <div className="bg-[#353241]/70 flex items-center justify-center text-white text-[12px] font-semibold">
                      +3
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-[#353241]">
                  Sunday market haul + what&apos;s in my studio bag this week
                </p>
              </article>
            )}

            {/* Post 2: Text Public */}
            {showPublic && (
              <article className="flex flex-col gap-[4px] pb-[10px] border-b border-[#f0eeeb]">
                <span className="text-[8.5px] text-[#6c6c77]">2h ago</span>
                <p className="text-[10px] leading-[14px] text-[#353241]">
                  Three things I wish someone told me before my first year of teaching yoga: your
                  body will not look like your students&apos; bodies, rest is a practice not a
                  reward, and the
                  {textPostExpanded
                    ? ' quiet moments between transitions are where your students learn to breathe.'
                    : '...'}
                </p>
                <button
                  type="button"
                  onClick={() => setTextPostExpanded((p) => !p)}
                  className="text-[9px] font-medium text-[#6c6c77] self-start"
                >
                  {textPostExpanded ? 'see less' : 'see more'}
                </button>
              </article>
            )}

            {/* Post 3: Photo 3 images */}
            {showPublic && (
              <article className="flex flex-col gap-[6px] pb-[10px] border-b border-[#f0eeeb]">
                <span className="text-[8.5px] text-[#6c6c77]">5h ago</span>
                <div className="grid grid-cols-[1.45fr_1fr] gap-[3px] h-[160px] rounded-[8px] overflow-hidden">
                  <div className="bg-[#ededed] flex items-center justify-center">
                    <ImageIcon className="size-[14px] text-[#929292]" />
                  </div>
                  <div className="grid grid-rows-2 gap-[3px]">
                    <div className="bg-[#e9e9e9] flex items-center justify-center">
                      <ImageIcon className="size-[12px] text-[#929292]" />
                    </div>
                    <div className="bg-[#e9e9e9] flex items-center justify-center">
                      <ImageIcon className="size-[12px] text-[#929292]" />
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-[#353241]">Studio shoot</p>
              </article>
            )}

            {/* Post 4: VideoPortrait 9:16 */}
            {showPublic && (
              <article className="flex flex-col gap-[6px] pb-[10px] border-b border-[#f0eeeb]">
                <span className="text-[8.5px] text-[#6c6c77]">18h ago</span>
                <div className="flex justify-center bg-[#fafaf8] rounded-[8px] py-2">
                  <div className="relative w-[132px] h-[210px] rounded-[8px] bg-[#18171d] flex items-center justify-center overflow-hidden">
                    <div className="size-[28px] rounded-full bg-white/90 flex items-center justify-center text-[#18171d]">
                      <Play className="size-[11px] fill-current ml-0.5" />
                    </div>
                    <span className="absolute bottom-[6px] right-[6px] px-[5px] py-[1px] rounded bg-black/70 text-white text-[8px]">
                      0:48
                    </span>
                  </div>
                </div>
                <p className="text-[10px] text-[#353241]">
                  Quick tip: reset your breath before a hard set
                </p>
              </article>
            )}

            {/* Post 5: Quote New Post */}
            {showPublic && (
              <article className="flex flex-col gap-[4px] pb-[10px] border-b border-[#f0eeeb]">
                <div className="flex items-center justify-between">
                  <span className="text-[8.5px] text-[#6c6c77]">20h ago</span>
                  <span
                    className="px-[6px] py-[2px] rounded-full text-[8px] font-medium"
                    style={{ backgroundColor: theme.softBg, color: theme.primary }}
                  >
                    New Post
                  </span>
                </div>
                <p className="text-[10px] font-medium text-[#353241]">
                  “Zone 2 cardio this week — who&apos;s in?”
                </p>
              </article>
            )}

            {/* Post 6: VideoLandscape PPV */}
            {showMembers && (
              <article className="flex flex-col gap-[6px] pb-[10px] border-b border-[#f0eeeb]">
                <div className="flex items-center justify-between">
                  <span className="text-[8.5px] text-[#6c6c77]">2 days ago</span>
                  <span className="inline-flex items-center gap-[3px] px-[6px] py-[2px] rounded-full bg-[#f1f0ec] text-[8px] font-medium text-[#353241]">
                    <Lock className="size-[7px]" /> PPV
                  </span>
                </div>
                <div className="relative h-[155px] rounded-[8px] bg-[#2a2933] flex flex-col items-center justify-center gap-[6px] text-white overflow-hidden">
                  <span className="absolute top-[8px] left-[8px] px-[5px] py-[1px] rounded bg-black/60 text-[8px]">
                    16:9
                  </span>
                  <Video className="size-[16px] opacity-75" />
                  <span className="inline-flex items-center gap-[4px] px-[10px] py-[4px] rounded-full bg-white text-[#18171d] text-[9px] font-semibold">
                    <Lock className="size-[8px]" /> Unlock · ₹99
                  </span>
                  <span className="absolute bottom-[8px] right-[8px] px-[5px] py-[1px] rounded bg-black/60 text-[8px]">
                    0:32
                  </span>
                </div>
                <p className="text-[10px] text-[#353241]">
                  Full studio walkthrough + gear list (members bonus cut)
                </p>
              </article>
            )}

            {/* Post 7: Poll */}
            {showPublic && (
              <article className="flex flex-col gap-[6px] pb-[10px] border-b border-[#f0eeeb]">
                <span className="text-[8.5px] text-[#6c6c77]">2d ago</span>
                <button
                  type="button"
                  onClick={() => setSelectedPoll('hiit')}
                  className="relative h-[22px] w-full rounded-[6px] bg-[#f1f0ec] overflow-hidden flex items-center justify-between px-[8px] text-[9px]"
                >
                  <span
                    className="absolute inset-y-0 left-0 rounded-[6px] transition-all"
                    style={{ width: `${hiitPct}%`, backgroundColor: theme.softBg }}
                  />
                  <span className="relative font-medium text-[#353241]">HIIT</span>
                  <span className="relative font-semibold text-[#353241]">{hiitPct}%</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPoll('yoga')}
                  className="relative h-[22px] w-full rounded-[6px] bg-[#f1f0ec] overflow-hidden flex items-center justify-between px-[8px] text-[9px]"
                >
                  <span
                    className="absolute inset-y-0 left-0 rounded-[6px] transition-all"
                    style={{ width: `${yogaPct}%`, backgroundColor: theme.softBg }}
                  />
                  <span className="relative font-medium text-[#353241]">Yoga Flow</span>
                  <span className="relative font-semibold text-[#353241]">{yogaPct}%</span>
                </button>
                <p className="text-[10px] text-[#353241]">
                  Which workout style should I cover next week?
                </p>
              </article>
            )}

            {/* Post 8: Members Locked Grid */}
            {showMembers && (
              <article className="flex flex-col gap-[6px] pb-[10px] border-b border-[#f0eeeb]">
                <div className="flex items-center justify-between">
                  <span className="text-[8.5px] text-[#6c6c77]">4 days ago</span>
                  <span
                    className="px-[6px] py-[2px] rounded-full text-[8px] font-medium"
                    style={{ backgroundColor: theme.softBg, color: theme.primary }}
                  >
                    Members
                  </span>
                </div>
                <div className="relative h-[150px] rounded-[8px] bg-[#e9e9e9] flex items-center justify-center">
                  <span className="inline-flex items-center gap-[4px] px-[10px] py-[4px] rounded-full bg-white shadow-sm text-[#18171d] text-[9px] font-semibold">
                    <Lock className="size-[8px]" /> Unlock · ₹99
                  </span>
                </div>
                <p className="text-[10px] text-[#353241]">
                  Behind the scenes prepping for next month&apos;s workshop
                </p>
              </article>
            )}

            {/* Post 9: Audio Voice Note */}
            {showPublic && (
              <article className="flex flex-col gap-[6px] pb-[10px] border-b border-[#f0eeeb]">
                <span className="text-[8.5px] text-[#6c6c77]">4d ago</span>
                <div className="h-[34px] rounded-[8px] bg-[#fafaf8] border border-[#e2e0e6] px-[8px] flex items-center justify-between gap-[8px]">
                  <button
                    type="button"
                    onClick={() => setAudioPlaying((p) => !p)}
                    aria-label={audioPlaying ? 'Pause voice note' : 'Play voice note'}
                    className="size-[21px] rounded-full text-white flex items-center justify-center shrink-0"
                    style={{ backgroundColor: theme.primary }}
                  >
                    {audioPlaying ? (
                      <Pause className="size-[9px] fill-current" />
                    ) : (
                      <Play className="size-[9px] fill-current ml-0.5" />
                    )}
                  </button>
                  <div className="flex items-center gap-[2px] flex-1 overflow-hidden">
                    {AUDIO_BARS.map((height, idx) => (
                      <span
                        key={idx}
                        className="w-[2px] rounded-full shrink-0"
                        style={{
                          height: `${height}px`,
                          backgroundColor:
                            idx < (audioPlaying ? 18 : 10) ? theme.primary : '#d5d3db',
                        }}
                      />
                    ))}
                  </div>
                  <span className="text-[8.5px] text-[#5f5f69] shrink-0">1:12</span>
                </div>
                <p className="text-[10px] text-[#353241]">
                  Voice note: staying consistent when motivation dips
                </p>
              </article>
            )}

            {/* Post 10: Photo 6d ago */}
            {showPublic && (
              <article className="flex flex-col gap-[6px]">
                <span className="text-[8.5px] text-[#6c6c77]">6d ago</span>
                <div className="h-[140px] rounded-[8px] bg-[#ededed] flex items-center justify-center">
                  <ImageIcon className="size-[16px] text-[#929292]" />
                </div>
                <p className="text-[10px] text-[#353241]">Morning routine flatlay</p>
              </article>
            )}
          </section>

          {/* Column 3 · Announcements + Subscriptions */}
          <aside className="flex flex-col gap-[14px]">
            {/* Announcement Carousel */}
            <div className="flex flex-col gap-[6px]">
              <div
                className="rounded-[12px] p-[11px] text-white flex flex-col gap-[10px] relative overflow-hidden"
                style={{ background: theme.bannerBg }}
              >
                <div className="inline-flex items-center gap-[4px] self-start px-[6px] py-[2px] rounded-full bg-white/15">
                  <span className="size-[3.5px] rounded-full bg-white" />
                  <span className="text-[7.5px] font-semibold tracking-wide">
                    {activeSlide.eyebrow}
                  </span>
                </div>

                <div className="pt-[14px] flex flex-col gap-[4px]">
                  <p className="text-[10.5px] font-semibold leading-[14px]">
                    {activeSlide.title}
                  </p>
                  <p className="text-[8.5px] text-white/85">{activeSlide.date}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setReminderSet((p) => !p)}
                  className="self-start h-[20px] px-[8px] rounded-[6px] bg-white text-[#18171d] text-[8.5px] font-semibold inline-flex items-center gap-[4px]"
                >
                  {reminderSet ? <Check className="size-[8px]" /> : <Bell className="size-[8px]" />}
                  <span>{reminderSet ? 'Reminder Set' : 'Set Reminder'}</span>
                </button>
              </div>

              <div className="flex items-center justify-center gap-[4px]">
                {ANNOUNCEMENTS.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setAnnouncementIdx(idx)}
                    className="h-[3.5px] rounded-full transition-all"
                    style={{
                      width: idx === announcementIdx ? '10px' : '4px',
                      backgroundColor: idx === announcementIdx ? theme.primary : '#d9d7df',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Subscriptions */}
            <div className="flex flex-col gap-[8px]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#353241]">Subscriptions</span>
                <span className="text-[8.5px] text-[#5f5f69] inline-flex items-center">
                  View all <ChevronRight className="size-[9px]" />
                </span>
              </div>

              <div className="rounded-[10px] border border-[#e2e0e6] bg-white p-[10px] flex flex-col gap-[6px]">
                <span className="text-[10px] font-semibold text-[#353241]">Community</span>
                <div className="flex items-baseline gap-[2px]">
                  <span className="text-[14px] font-bold text-[#353241]">₹199</span>
                  <span className="text-[8.5px] text-[#6c6c77]">/mo</span>
                </div>
                <p className="text-[8.5px] text-[#5f5f69]">Community posts &amp; Lives</p>
                <button
                  type="button"
                  className="mt-1 h-[25px] w-full rounded-[6px] text-[9.5px] font-semibold text-white"
                  style={{ backgroundColor: theme.primary }}
                >
                  Subscribe
                </button>
              </div>

              <div className="rounded-[10px] border border-[#e2e0e6] bg-white p-[10px] flex flex-col gap-[6px]">
                <span className="text-[10px] font-semibold text-[#353241]">Inner Circle</span>
                <div className="flex items-baseline gap-[2px]">
                  <span className="text-[14px] font-bold text-[#353241]">₹599</span>
                  <span className="text-[8.5px] text-[#6c6c77]">/mo</span>
                </div>
                <p className="text-[8.5px] text-[#5f5f69]">Everything + 1:1 access</p>
                <button
                  type="button"
                  className="mt-1 h-[25px] w-full rounded-[6px] text-[9.5px] font-semibold text-white"
                  style={{ backgroundColor: theme.primary }}
                >
                  Subscribe
                </button>
              </div>

              <div className="flex justify-end pt-1">
                <span className="inline-flex items-center gap-[4px] px-[9px] py-[5px] rounded-full bg-[#18171d] text-white text-[8.5px] font-medium">
                  <Sparkles className="size-[8px]" />
                  <span>Create your own website</span>
                </span>
              </div>
            </div>
          </aside>
        </div>

        {/* Footer */}
        <footer className="border-t border-[#f0eeeb] px-4 sm:px-[36px] py-[16px] flex flex-col gap-[10px] bg-[#fafaf8]">
          <div className="flex items-center justify-between text-[9px] text-[#5f5f69]">
            <span className="inline-flex items-center gap-[4px] font-medium text-[#353241]">
              <Zap className="size-[9px]" style={{ color: theme.primary }} />
              Powered by Creator-O
            </span>
            <span>2.4K Subscribers</span>
          </div>
          <div className="h-px bg-[#f0eeeb]" />
          <div className="flex items-center justify-between text-[8.5px] text-[#6c6c77]">
            <span>
              © 2026 {creatorName} · creators.app/{username}
            </span>
            <span className="px-[9px] py-[4px] rounded-full border border-[#e2e0e6] bg-white text-[#353241] font-medium">
              Create your own website
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
