import { Video, X } from 'lucide-react';
import { useState } from 'react';
import { CallLobbyModal } from './CallLobbyModal';
import { INITIAL_UPCOMING_CALLS } from '../data/mockBookingsData';
import type { UpcomingCall } from '../../../types/bookings';

export type NotificationMode = 'none' | 'upcoming_10m' | 'live_now';

interface GlobalCallNotificationProps {
  mode: NotificationMode;
  onDismiss: () => void;
  onSnooze: () => void;
}

export function GlobalCallNotification({
  mode,
  onDismiss,
  onSnooze,
}: GlobalCallNotificationProps) {
  const [lobbyCall, setLobbyCall] = useState<UpcomingCall | null>(null);

  if (mode === 'none' && !lobbyCall) return null;

  const kabirCall = INITIAL_UPCOMING_CALLS[0];
  const isLive = mode === 'live_now';

  return (
    <>
      {mode !== 'none' && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[24px] right-[24px] z-50 w-[calc(100%-32px)] max-w-[360px] bg-white border border-[#e2e0e6] rounded-[14px] shadow-[0px_12px_32px_rgba(0,0,0,0.12)] p-[17px] flex flex-col gap-[12px]"
        >
          <div className="flex items-start justify-between gap-[12px]">
            <div className="flex items-start gap-[12px] min-w-0">
              <span className="size-[40px] rounded-full bg-[#f1f0ec] text-[#18171d] text-[15px] font-semibold flex items-center justify-center shrink-0">
                {kabirCall.fanName.charAt(0)}
              </span>

              <div className="flex flex-col gap-[3px] min-w-0">
                <div className="flex items-center gap-[6px]">
                  {isLive && <span className="size-[8px] rounded-full bg-[#e5484d] shrink-0" />}
                  <span
                    className={`text-[11px] font-semibold tracking-[0.04em] uppercase ${
                      isLive ? 'text-[#db332e]' : 'text-[#6c6c77]'
                    }`}
                  >
                    {isLive ? 'LIVE NOW' : 'STARTS IN 10 MIN'}
                  </span>
                </div>

                <p className="text-[14px] font-semibold leading-[20px] text-[#18171d]">
                  {isLive
                    ? 'Kabir is waiting — your call has started'
                    : 'Your call with Kabir is coming up'}
                </p>

                <p className="text-[12.5px] leading-[16px] text-[#5f5f69]">
                  Kabir Singh · Video · 30 min
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="text-[#6c6c77] hover:text-[#18171d] p-0.5 shrink-0"
            >
              <X className="size-[14px]" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-[8px]">
            <button
              type="button"
              onClick={isLive ? onDismiss : onSnooze}
              className="h-[35px] rounded-[8px] border border-[#e2e0e6] bg-white hover:bg-[#fafaf8] text-[13px] font-semibold text-[#18171d] transition-colors"
            >
              {isLive ? 'Dismiss' : 'Remind me in 5 min'}
            </button>

            <button
              type="button"
              onClick={() =>
                setLobbyCall({
                  ...kabirCall,
                  stage: isLive ? 'live' : 'join_window',
                })
              }
              className={`h-[35px] rounded-[8px] text-[13px] font-semibold text-white inline-flex items-center justify-center gap-[6px] transition-colors ${
                isLive
                  ? 'bg-[#e5484d] hover:bg-[#cf343b]'
                  : 'bg-[#18171d] hover:bg-[#2a2933]'
              }`}
            >
              <Video className="size-[14px]" />
              <span>{isLive ? 'Join now' : 'Open lobby'}</span>
            </button>
          </div>
        </div>
      )}

      <CallLobbyModal call={lobbyCall} onClose={() => setLobbyCall(null)} />
    </>
  );
}
