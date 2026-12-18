import {
  Calendar,
  Check,
  ChevronRight,
  Clock,
  ExternalLink,
  Link2,
  MoreHorizontal,
  Phone,
  Radio,
  Sparkles,
  TrendingUp,
  Video,
} from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { CreatorWorkspaceLayout } from '../../../components/layout/CreatorWorkspaceLayout';
import { useAuthSession } from '../../../hooks/useAuthSession';
import type {
  CallRequest,
  PastCall,
  UpcomingCall,
  UpcomingCallStage,
} from '../../../types/bookings';
import { CallLobbyModal } from '../components/CallLobbyModal';
import { DeclineRequestModal } from '../components/DeclineRequestModal';
import { FanAvatar } from '../components/FanAvatar';
import { RequestDetailsDrawer } from '../components/RequestDetailsDrawer';
import {
  CALL_KPI_STATS,
  INITIAL_CALL_REQUESTS,
  INITIAL_PAST_CALLS,
  INITIAL_UPCOMING_CALLS,
} from '../data/mockBookingsData';

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function CallsDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthSession();

  const [requests, setRequests] = useState<CallRequest[]>(INITIAL_CALL_REQUESTS);
  const [upcomingCalls, setUpcomingCalls] = useState<UpcomingCall[]>(INITIAL_UPCOMING_CALLS);
  const [pastCalls, setPastCalls] = useState<PastCall[]>(INITIAL_PAST_CALLS);
  const [showPastCalls, setShowPastCalls] = useState(false);

  // C23 Side Panel, C36 Decline Modal, C32 Toast, C49 More Menu, C48/C50 Lobby
  const [detailRequest, setDetailRequest] = useState<CallRequest | null>(null);
  const [declineTarget, setDeclineTarget] = useState<CallRequest | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [activeLobbyCall, setActiveLobbyCall] = useState<UpcomingCall | null>(null);
  const [bookingLinkCopied, setBookingLinkCopied] = useState(false);

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const pendingRequests = requests.filter((r) => r.status === 'pending');
  const nextCall = upcomingCalls[0];
  const showCallStatePreview = new URLSearchParams(window.location.search).get('preview') === 'calls';
  const username = user.profile?.username || 'aanya';
  const bookingLink = `https://creator.link/${username}`;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 4000);
  };

  const handleAcceptRequest = (req: CallRequest) => {
    setRequests((prev) =>
      prev.map((item) => (item.id === req.id ? { ...item, status: 'accepted' } : item))
    );
    const [dayPart, numPart] = req.dateLabel.split(',')[0].toUpperCase().split(' ');
    const newUpcoming: UpcomingCall = {
      id: `up_${req.id}`,
      dayLabel: dayPart || 'THU',
      dayNumber: numPart || req.dateLabel.match(/\d+/)?.[0] || '8',
      fanName: req.fanName,
      fanHandle: req.fanHandle,
      avatarInitials: req.avatarInitials,
      medium: req.medium,
      durationMinutes: req.durationMinutes,
      priceInr: req.priceInr,
      timeRangeLabel: req.timeRangeLabel,
      stage: 'scheduled',
      note: req.note,
    };
    setUpcomingCalls((prev) => [...prev, newUpcoming]);
    setDetailRequest(null);
    showToast(`Booking accepted · ${req.fanName} added to Upcoming`);
  };

  const handleConfirmDecline = (
    req: CallRequest,
    reason: string,
    note: string,
    sendBookingLink: boolean
  ) => {
    setRequests((prev) =>
      prev.map((item) => (item.id === req.id ? { ...item, status: 'refunded' } : item))
    );
    setPastCalls((prev) => [
      {
        id: `past_${req.id}`,
        dateLabel: `${req.dateLabel} · ${req.timeRangeLabel}`,
        fanName: req.fanName,
        medium: req.medium,
        durationMinutes: req.durationMinutes,
        priceInr: req.priceInr,
        outcome: 'Declined · Refunded',
      },
      ...prev,
    ]);
    setDeclineTarget(null);
    setDetailRequest(null);
    const declineDetails = [
      reason,
      note.trim() ? 'message included' : null,
      sendBookingLink ? 'booking link sent' : null,
    ].filter(Boolean);
    showToast(
      `Request declined · ${req.fanName.split(' ')[0]} refunded ${formatInr(req.priceInr)}${
        declineDetails.length > 0 ? ` · ${declineDetails.join(' · ')}` : ''
      }`
    );
  };

  const handleCancelUpcoming = (call: UpcomingCall) => {
    setUpcomingCalls((prev) => prev.filter((item) => item.id !== call.id));
    setOpenMenuId(null);
    showToast(`Call with ${call.fanName} cancelled · Refund initiated`);
  };

  const handleCopyBookingLink = async () => {
    try {
      await navigator.clipboard.writeText(bookingLink);
      setBookingLinkCopied(true);
      window.setTimeout(() => setBookingLinkCopied(false), 2000);
    } catch {
      showToast('Unable to copy the booking link. Please copy it manually.');
    }
  };

  const setNextCallStage = (stage: UpcomingCallStage) => {
    if (!nextCall) return;
    setUpcomingCalls((prev) =>
      prev.map((item, idx) =>
        idx === 0
          ? {
              ...item,
              stage,
              startsInLabel:
                stage === 'scheduled'
                  ? 'Starts in 2h 15m'
                  : stage === 'join_window'
                    ? 'Starts in 10 min'
                    : 'Live · started 2 min ago',
            }
          : item
      )
    );
  };

  return (
    <CreatorWorkspaceLayout>
      <div className="max-w-[1180px] mx-auto px-4 sm:px-8 lg:px-[40px] py-[32px] flex flex-col gap-[24px] relative">
        {/* Header (3:3929) */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-[4px]">
            <h1 className="text-[26px] sm:text-[28px] font-semibold leading-[31px] text-[#18171d]">
              Calls
            </h1>
            <p className="text-[14px] leading-[18px] text-[#5f5f69]">
              Manage 1:1 call requests from fans and brands.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/bookings/availability')}
            className="h-[42px] px-[18px] rounded-[8px] border border-[#e2e0e6] bg-white hover:bg-[#fafaf8] text-[14px] font-semibold text-[#18171d] inline-flex items-center gap-[8px] self-start sm:self-auto transition-colors"
          >
            <Calendar className="size-[16px] text-[#353241]" />
            <span>Manage availability</span>
          </button>
        </header>

        {/* KPI Cards Row (3:9656) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-[20px] pb-[22px] border-b border-[#f0eeeb]">
          {CALL_KPI_STATS.map((stat) => (
            <div
              key={stat.id}
              className="bg-white border border-[#e2e0e6] rounded-[12px] p-[16px] flex flex-col justify-between min-h-[124px]"
            >
              <div className="flex items-start gap-[10px]">
                <span className="size-[22px] rounded-[6px] bg-[#f1f0ec] flex items-center justify-center shrink-0 mt-0.5">
                  <Radio className="size-[13px] text-[#353241]" />
                </span>
                <div className="flex flex-col gap-[4px]">
                  <span className="text-[13px] font-medium text-[#5f5f69]">{stat.label}</span>
                  <span className="text-[20px] font-semibold text-[#18171d]">{stat.value}</span>
                </div>
              </div>

              <div className="flex items-center gap-[6px] mt-4 text-[12px] text-[#5f5f69]">
                <TrendingUp className="size-[14px] text-[#339933] shrink-0" />
                <span>{stat.delta}</span>
              </div>
            </div>
          ))}
        </section>

        {/* Body 2-Column Grid (3:3936) */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,736px)_340px] gap-[24px] items-start">
          {/* Left Column */}
          <div className="flex flex-col gap-[24px] min-w-0">
            <div className="flex items-center justify-between">
              {showPastCalls ? (
                <button
                  type="button"
                  onClick={() => setShowPastCalls(false)}
                  className="text-[13px] font-semibold text-[#18171d] hover:underline"
                >
                  ← Back to active calls
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={() => setShowPastCalls((p) => !p)}
                className="inline-flex items-center gap-[4px] text-[13px] font-medium text-[#5f5f69] hover:text-[#18171d]"
              >
                <span>{showPastCalls ? 'Active calls' : 'Past calls'}</span>
                <ChevronRight className="size-[12px]" />
              </button>
            </div>

            {showPastCalls ? (
              <section className="flex flex-col gap-[12px]">
                <h2 className="text-[12px] font-semibold tracking-[0.04em] text-[#5f5f69] uppercase">
                  PAST CALLS
                </h2>
                <div className="bg-white border border-[#e2e0e6] rounded-[12px] divide-y divide-[#f0eeeb]">
                  {pastCalls.map((call) => (
                    <div
                      key={call.id}
                      className="p-[18px] flex items-center justify-between gap-4"
                    >
                      <div className="flex flex-col gap-1">
                        <span className="text-[14px] font-semibold text-[#18171d]">
                          {call.fanName}
                        </span>
                        <span className="text-[12.5px] text-[#5f5f69]">
                          {call.dateLabel} · {call.medium === 'video' ? 'Video' : 'Voice'} ·{' '}
                          {call.durationMinutes} min · {formatInr(call.priceInr)}
                        </span>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium ${
                          call.outcome === 'Completed'
                            ? 'bg-[#c6ede5]/60 text-[#18171d]'
                            : 'bg-[#f1f0ec] text-[#5f5f69]'
                        }`}
                      >
                        {call.outcome}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            ) : (
              <>
                {/* NEEDS YOUR RESPONSE (3:3943) */}
                <section className="flex flex-col gap-[12px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-[8px]">
                      <h2 className="text-[12px] font-semibold tracking-[0.04em] text-[#5f5f69] uppercase">
                        NEEDS YOUR RESPONSE
                      </h2>
                      <span className="px-[7px] h-[18px] rounded-full bg-[#f1f0ec] text-[#18171d] text-[11px] font-semibold inline-flex items-center justify-center">
                        {pendingRequests.length}
                      </span>
                    </div>
                    <span className="text-[12px] text-[#6c6c77]">
                      Requests expire if not answered in 48h
                    </span>
                  </div>

                  {pendingRequests.length === 0 ? (
                    <div className="bg-white border border-[#e2e0e6] rounded-[12px] p-6 text-center text-[14px] text-[#5f5f69]">
                      No pending requests right now.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-[12px]">
                      {pendingRequests.map((req) => (
                        <article
                          key={req.id}
                          className="bg-white border border-[#e2e0e6] rounded-[12px] p-[21px] flex flex-col gap-[14px]"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-[10px] min-w-0">
                              <FanAvatar
                                name={req.fanName}
                                initials={req.avatarInitials}
                                className="size-[28px] rounded-full bg-[#e5deeb] text-[#613584] text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5"
                              />
                              <div className="flex flex-col gap-[4px] min-w-0">
                                <div className="flex flex-wrap items-center gap-[8px]">
                                  <span className="text-[15px] font-semibold text-[#18171d]">
                                    {req.fanName}
                                  </span>
                                  <span className="h-[22px] px-[10px] rounded-full bg-[#f1f0ec] text-[#353241] text-[11.5px] font-medium inline-flex items-center gap-[5px]">
                                    {req.medium === 'video' ? (
                                      <Video className="size-[12px]" />
                                    ) : (
                                      <Phone className="size-[12px]" />
                                    )}
                                    <span>
                                      {req.medium === 'video' ? 'Video' : 'Voice'} ·{' '}
                                      {req.durationMinutes} min
                                    </span>
                                  </span>
                                </div>
                                <p className="text-[12.5px] text-[#5f5f69]">
                                  {req.fanHandle} · {req.historyLabel}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-[6px] shrink-0">
                              <span className="text-[15px] font-semibold text-[#18171d]">
                                {formatInr(req.priceInr)}
                              </span>
                              <span className="h-[22px] px-[10px] rounded-full bg-[#ffe8cc]/70 text-[#7c4a03] text-[11.5px] font-medium inline-flex items-center gap-[5px]">
                                <Clock className="size-[11px]" />
                                <span>Respond in {req.respondWithinHours}h</span>
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-[8px]">
                            <div className="flex items-center gap-[6px] text-[13px] text-[#353241]">
                              <Calendar className="size-[14px] text-[#5f5f69]" />
                              <span>
                                {req.dateLabel} · {req.timeRangeLabel}
                              </span>
                            </div>

                            {req.conflictNotice && (
                              <div className="inline-flex items-center gap-[6px] self-start px-[10px] py-[4px] rounded-[6px] bg-[#fafaf8] border border-[#f0eeeb] text-[12px] text-[#5f5f69]">
                                <Clock className="size-[11px] shrink-0" />
                                <span>{req.conflictNotice}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-4 pt-[2px]">
                            <button
                              type="button"
                              onClick={() => setDetailRequest(req)}
                              className="inline-flex items-center gap-[4px] text-[13px] font-medium text-[#353241] hover:text-[#18171d]"
                            >
                              <span>View details</span>
                              <ChevronRight className="size-[12px]" />
                            </button>

                            <div className="flex items-center gap-[10px]">
                              <button
                                type="button"
                                onClick={() => setDeclineTarget(req)}
                                className="h-[35px] px-[15px] rounded-[8px] border border-[#e2e0e6] bg-white hover:bg-[#fafaf8] text-[13px] font-semibold text-[#18171d] transition-colors"
                              >
                                Decline
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAcceptRequest(req)}
                                className="h-[33px] px-[14px] rounded-[8px] bg-[#18171d] hover:bg-[#2a2933] text-[13px] font-semibold text-white transition-colors"
                              >
                                Accept
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>

                {/* UPCOMING (3:4013) */}
                <section className="flex flex-col gap-[12px]">
                  <div className="flex items-center gap-[8px]">
                    <h2 className="text-[12px] font-semibold tracking-[0.04em] text-[#5f5f69] uppercase">
                      UPCOMING
                    </h2>
                    <span className="px-[7px] h-[18px] rounded-full bg-[#f1f0ec] text-[#18171d] text-[11px] font-semibold inline-flex items-center justify-center">
                      {upcomingCalls.length}
                    </span>
                  </div>

                  <div className="bg-white border border-[#e2e0e6] rounded-[12px] divide-y divide-[#f0eeeb]">
                    {upcomingCalls.map((call) => {
                      const canJoin = call.stage === 'join_window' || call.stage === 'live';
                      return (
                        <div
                          key={call.id}
                          className="px-[20px] py-[16px] flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 relative"
                        >
                          <div className="flex items-center gap-[16px] min-w-0">
                            <div className="size-[54px] rounded-[10px] bg-[#fafaf8] border border-[#f0eeeb] flex flex-col items-center justify-center shrink-0">
                              <span className="text-[10px] font-semibold text-[#5f5f69] uppercase">
                                {call.dayLabel}
                              </span>
                              <span className="text-[17px] font-semibold text-[#18171d] leading-tight">
                                {call.dayNumber}
                              </span>
                            </div>

                            <div className="flex items-center gap-[10px] min-w-0">
                              <FanAvatar
                                name={call.fanName}
                                initials={call.avatarInitials}
                                className="size-[26px] rounded-full bg-[#e5deeb] text-[#613584] text-[11px] font-semibold flex items-center justify-center shrink-0"
                              />
                              <div className="flex flex-col gap-[2px] min-w-0">
                                <span className="text-[14px] font-semibold text-[#18171d] truncate">
                                  {call.fanName}
                                </span>
                                <span className="text-[12.5px] text-[#5f5f69] flex items-center gap-[6px] truncate">
                                  {call.medium === 'video' ? (
                                    <Video className="size-[13px] shrink-0" />
                                  ) : (
                                    <Phone className="size-[13px] shrink-0" />
                                  )}
                                  <span className="truncate">
                                    {call.timeRangeLabel} ·{' '}
                                    {call.medium === 'video' ? 'Video' : 'Voice'} ·{' '}
                                    {call.durationMinutes} min · {formatInr(call.priceInr)}
                                  </span>
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-[10px] shrink-0 ml-auto">
                            {call.startsInLabel && (
                              <span
                                className={`h-[28px] px-[10px] rounded-full text-[12px] font-medium inline-flex items-center gap-[6px] ${
                                  call.stage === 'live'
                                    ? 'bg-[#c6ede5] text-[#18171d]'
                                    : 'bg-[#fafaf8] border border-[#e2e0e6] text-[#353241]'
                                }`}
                              >
                                {call.stage === 'live' ? (
                                  <span className="size-[7px] rounded-full bg-[#339933]" />
                                ) : (
                                  <Clock className="size-[12px] text-[#5f5f69]" />
                                )}
                                <span>{call.startsInLabel}</span>
                              </span>
                            )}

                            {canJoin ? (
                              <button
                                type="button"
                                onClick={() => setActiveLobbyCall(call)}
                                className="h-[33px] px-[16px] rounded-[8px] bg-[#18171d] hover:bg-[#2a2933] text-[13px] font-semibold text-white"
                              >
                                Join
                              </button>
                            ) : (
                              !call.startsInLabel && (
                                <button
                                  type="button"
                                  onClick={() => setActiveLobbyCall(call)}
                                  className="h-[35px] px-[15px] rounded-[8px] border border-[#e2e0e6] bg-white hover:bg-[#fafaf8] text-[13px] font-semibold text-[#18171d]"
                                >
                                  Details
                                </button>
                              )
                            )}

                            <div className="relative">
                              <button
                                type="button"
                                aria-label="More options"
                                onClick={() =>
                                  setOpenMenuId((curr) => (curr === call.id ? null : call.id))
                                }
                                className="size-[34px] rounded-[8px] hover:bg-[#fafaf8] flex items-center justify-center text-[#5f5f69]"
                              >
                                <MoreHorizontal className="size-[16px]" />
                              </button>

                              {openMenuId === call.id && (
                                <div className="absolute right-0 top-[38px] z-20 w-[180px] bg-white border border-[#e2e0e6] rounded-[10px] shadow-[0px_4px_12px_rgba(0,0,0,0.08)] p-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleCancelUpcoming(call)}
                                    className="w-full px-3 py-2 rounded-[6px] text-left text-[13px] font-medium text-[#db332e] hover:bg-[#fdecec]"
                                  >
                                    Cancel call
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </>
            )}
          </div>

          {/* Right Column (3:4070) */}
          <aside className="flex flex-col gap-[16px]">
            {nextCall && (
              <div className="bg-white border border-[#e2e0e6] rounded-[12px] p-[20px] flex flex-col gap-[14px]">
                <div className="flex items-center justify-between">
                  <span
                    className={`h-[22px] px-[10px] rounded-full text-[11.5px] font-semibold inline-flex items-center ${
                      nextCall.stage === 'live'
                        ? 'bg-[#c6ede5] text-[#18171d]'
                        : 'bg-[#e5deeb] text-[#613584]'
                    }`}
                  >
                    {nextCall.stage === 'live' ? 'Live now' : 'Next call'}
                  </span>
                  <span className="text-[12px] font-medium text-[#5f5f69]">
                    {nextCall.stage === 'scheduled'
                      ? 'in 2h 15m'
                      : nextCall.stage === 'join_window'
                        ? 'in 10 min'
                        : 'started 2m ago'}
                  </span>
                </div>

                <div className="flex items-center gap-[12px]">
                  <FanAvatar
                    name={nextCall.fanName}
                    initials={nextCall.avatarInitials}
                    className="size-[40px] rounded-full bg-[#f1f0ec] text-[#18171d] text-[15px] font-semibold flex items-center justify-center shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-[#18171d] truncate">
                      {nextCall.fanName}
                    </p>
                    <p className="text-[12.5px] text-[#5f5f69] truncate">
                      Today · 4:00 PM · {nextCall.medium === 'video' ? 'Video' : 'Voice'} ·{' '}
                      {nextCall.durationMinutes} min
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={nextCall.stage === 'scheduled'}
                  onClick={() => setActiveLobbyCall(nextCall)}
                  className={`h-[36px] w-full rounded-[8px] text-[13px] font-semibold transition-colors ${
                    nextCall.stage === 'scheduled'
                      ? 'bg-[#e5e5e8] text-[#a6a6ad]'
                      : 'bg-[#18171d] hover:bg-[#2a2933] text-white'
                  }`}
                >
                  {nextCall.stage === 'live' ? 'Join now' : 'Open lobby'}
                </button>

                <p className="text-[12px] text-[#6c6c77] text-center">
                  {nextCall.stage === 'scheduled'
                    ? 'Opens 10 minutes before the call'
                    : nextCall.stage === 'join_window'
                      ? 'Join window is open'
                      : `${nextCall.fanName.split(' ')[0]} is waiting in the call`}
                </p>

                {/* Preview switcher for C1 / C48 / C50 call timing states */}
                {showCallStatePreview && (
                  <div className="pt-2 border-t border-[#f0eeeb] flex items-center justify-between gap-1 text-[11px]">
                  <span className="text-[#6c6c77]">State:</span>
                  <div className="flex items-center gap-1">
                    {(
                      [
                        { id: 'scheduled', label: '2h 15m' },
                        { id: 'join_window', label: '10m' },
                        { id: 'live', label: 'Live' },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setNextCallStage(s.id)}
                        className={`px-2 py-0.5 rounded font-medium ${
                          nextCall.stage === s.id
                            ? 'bg-[#18171d] text-white'
                            : 'bg-[#f1f0ec] text-[#5f5f69]'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  </div>
                )}
              </div>
            )}

            {/* AI Banner (3:4086) */}
            <div className="bg-[#fafaf8] border border-[#e2e0e6] rounded-[12px] px-[16px] py-[14px] flex items-center justify-between gap-[12px]">
              <div className="flex items-center gap-[10px] min-w-0">
                <Sparkles className="size-[16px] text-[#592eff] shrink-0" />
                <p className="text-[12.5px] leading-[17px] text-[#353241]">
                  Your AI agent spoke with 2 brands — Zomato &amp; Boat
                </p>
              </div>
              <button
                type="button"
                className="text-[12px] font-semibold text-[#18171d] inline-flex items-center gap-[2px] shrink-0 hover:underline"
              >
                <span>View</span>
                <ChevronRight className="size-[12px]" />
              </button>
            </div>

            <div className="bg-white border border-[#e2e0e6] rounded-[12px] p-[20px] flex flex-col gap-[12px]">
              <h2 className="text-[14px] font-semibold text-[#18171d]">Your booking link</h2>
              <p className="text-[12.5px] leading-[18px] text-[#5f5f69]">
                One link for your bio, stories, emails, and media kit. Fans and brands can book
                from the same page and tell you who they are.
              </p>
              <div className="flex items-center justify-between gap-3 rounded-[8px] border border-[#e2e0e6] px-[12px] py-[9px]">
                <span className="flex min-w-0 items-center gap-[8px] text-[13px] font-medium text-[#18171d]">
                  <Link2 className="size-[14px] shrink-0 text-[#5f5f69]" />
                  <span className="truncate">creator.link/{username}</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyBookingLink}
                  className="h-[32px] shrink-0 rounded-[7px] border border-[#e2e0e6] px-[11px] text-[12px] font-semibold text-[#18171d] hover:bg-[#fafaf8]"
                >
                  {bookingLinkCopied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <a
                href={bookingLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-[6px] text-[12.5px] font-medium text-[#353241] hover:text-[#18171d]"
              >
                <ExternalLink className="size-[13px]" />
                <span>Preview booking page</span>
              </a>
            </div>
          </aside>
        </div>

        {/* C32 Toast */}
        {toastMessage && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#18171d] text-white px-4 py-2.5 rounded-[10px] shadow-lg flex items-center gap-2 text-[13px] font-medium">
            <Check className="size-4 text-[#c6ede5]" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>

      {/* C23 Side Panel */}
      <RequestDetailsDrawer
        request={detailRequest}
        onClose={() => setDetailRequest(null)}
        onAccept={handleAcceptRequest}
        onDeclineClick={(req) => {
          setDetailRequest(null);
          setDeclineTarget(req);
        }}
      />

      {/* C36 Decline Modal */}
      <DeclineRequestModal
        key={declineTarget?.id ?? 'closed'}
        request={declineTarget}
        onCancel={() => setDeclineTarget(null)}
        onConfirmDecline={handleConfirmDecline}
      />

      {/* Call Lobby Modal */}
      <CallLobbyModal call={activeLobbyCall} onClose={() => setActiveLobbyCall(null)} />
    </CreatorWorkspaceLayout>
  );
}
