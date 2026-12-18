import { Calendar, Clock, CreditCard, Phone, Video, X } from 'lucide-react';
import type { CallRequest } from '../../../types/bookings';
import { FanAvatar } from './FanAvatar';

interface RequestDetailsDrawerProps {
  request: CallRequest | null;
  onClose: () => void;
  onAccept: (req: CallRequest) => void;
  onDeclineClick: (req: CallRequest) => void;
}

export function RequestDetailsDrawer({
  request,
  onClose,
  onAccept,
  onDeclineClick,
}: RequestDetailsDrawerProps) {
  if (!request) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/25 backdrop-blur-[1px]">
      <div className="fixed inset-0" onClick={onClose} />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Request details for ${request.fanName}`}
        className="relative z-10 w-full max-w-[480px] h-full bg-white border-l border-[#e2e0e6] shadow-[-8px_0px_32px_rgba(0,0,0,0.1)] flex flex-col justify-between overflow-y-auto"
      >
        <div className="p-6 sm:p-[28px] flex flex-col gap-[24px]">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-[14px]">
              <FanAvatar
                name={request.fanName}
                initials={request.avatarInitials}
                className="size-[48px] rounded-full bg-[#e5deeb] text-[#613584] text-[16px] font-semibold flex items-center justify-center shrink-0"
              />
              <div className="flex flex-col gap-[6px]">
                <h2 className="text-[20px] font-semibold text-[#18171d] leading-tight">
                  {request.fanName}
                </h2>
                <p className="text-[13px] text-[#5f5f69]">
                  {request.fanHandle} · Fan since Aug 2026
                </p>
                <div className="flex flex-wrap items-center gap-[8px] mt-1">
                  <span className="h-[22px] px-[10px] rounded-full bg-[#f1f0ec] text-[#353241] text-[11.5px] font-medium inline-flex items-center">
                    {request.historyLabel}
                  </span>
                  <span className="h-[22px] px-[10px] rounded-full bg-[#ffe8cc]/70 text-[#7c4a03] text-[11.5px] font-medium inline-flex items-center gap-[5px]">
                    <Clock className="size-[11px]" />
                    <span>Respond in {request.respondWithinHours}h</span>
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="size-[32px] rounded-[8px] hover:bg-[#fafaf8] flex items-center justify-center text-[#5f5f69]"
            >
              <X className="size-[16px]" />
            </button>
          </div>

          <div className="h-px bg-[#f0eeeb]" />

          {/* Details Rows */}
          <div className="flex flex-col gap-[18px]">
            <div className="flex items-start gap-[12px]">
              {request.medium === 'video' ? (
                <Video className="size-[16px] text-[#5f5f69] mt-0.5 shrink-0" />
              ) : (
                <Phone className="size-[16px] text-[#5f5f69] mt-0.5 shrink-0" />
              )}
              <div className="flex flex-col gap-[2px]">
                <span className="text-[12px] font-medium text-[#6c6c77]">Call</span>
                <span className="text-[14px] font-semibold text-[#18171d]">
                  {request.medium === 'video' ? 'Video call' : 'Voice call'} ·{' '}
                  {request.durationMinutes} min
                </span>
              </div>
            </div>

            <div className="flex items-start gap-[12px]">
              <Calendar className="size-[16px] text-[#5f5f69] mt-0.5 shrink-0" />
              <div className="flex flex-col gap-[3px]">
                <span className="text-[12px] font-medium text-[#6c6c77]">When</span>
                <span className="text-[14px] font-semibold text-[#18171d]">
                  {request.dateLabel} · {request.timeRangeLabel} IST
                </span>
                {request.conflictNotice && (
                  <span className="text-[12.5px] text-[#7c4a03]">{request.conflictNotice}</span>
                )}
              </div>
            </div>

            <div className="flex items-start gap-[12px]">
              <CreditCard className="size-[16px] text-[#5f5f69] mt-0.5 shrink-0" />
              <div className="flex flex-col gap-[3px]">
                <span className="text-[12px] font-medium text-[#6c6c77]">Payment</span>
                <span className="text-[14px] font-semibold text-[#18171d]">
                  ₹{request.priceInr.toLocaleString('en-IN')} paid
                </span>
                <span className="text-[12.5px] text-[#5f5f69]">
                  Held safely until you accept. Refunded to {request.fanName.split(' ')[0]} if
                  declined.
                </span>
              </div>
            </div>
          </div>

          {/* Fan Message */}
          <div className="rounded-[12px] bg-[#fafaf8] border border-[#f0eeeb] p-[16px] flex flex-col gap-[6px]">
            <span className="text-[12px] font-semibold text-[#5f5f69]">
              Message from {request.fanName.split(' ')[0]}
            </span>
            <p className="text-[13.5px] leading-[20px] text-[#353241]">
              “{request.note}”
            </p>
          </div>
        </div>

        {/* Sticky Footer Actions */}
        <div className="px-6 sm:px-[28px] py-[18px] border-t border-[#f0eeeb] bg-white flex items-center justify-end gap-[10px]">
          <button
            type="button"
            onClick={() => onDeclineClick(request)}
            className="h-[42px] px-[19px] rounded-[8px] border border-[#e2e0e6] bg-white hover:bg-[#fafaf8] text-[14px] font-semibold text-[#18171d]"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => onAccept(request)}
            className="h-[40px] px-[18px] rounded-[8px] bg-[#18171d] hover:bg-[#2a2933] text-[14px] font-semibold text-white"
          >
            Accept
          </button>
        </div>
      </aside>
    </div>
  );
}
