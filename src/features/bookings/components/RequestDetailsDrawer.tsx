import { Calendar, Clock, CreditCard, Phone, Video, X } from 'lucide-react';
import type { CallRequest } from '../../../types/bookings';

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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/25">
      <div className="fixed inset-0" onClick={onClose} />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Request details for ${request.fanName}`}
        className="relative z-10 w-full max-w-[384px] h-full bg-white border-l border-[#e2e0e6] shadow-[-8px_0px_32px_rgba(0,0,0,0.1)] flex flex-col justify-between overflow-y-auto"
      >
        <div className="px-[22px] pt-[22px] pb-[18px] flex flex-col gap-[20px]">
          {/* Header */}
          <div className="flex items-start justify-between gap-[10px]">
            <div className="flex min-w-0 items-start gap-[12px]">
              <span className="size-[40px] shrink-0 rounded-full bg-[#f1f0ec] text-[15px] font-semibold text-[#353241] flex items-center justify-center">
                {request.fanName.charAt(0)}
              </span>
              <div className="min-w-0 flex flex-col gap-[4px]">
                <h2 className="text-[14px] font-semibold leading-tight text-[#18171d]">
                  {request.fanName}
                </h2>
                <p className="text-[11px] text-[#5f5f69]">
                  {request.fanHandle} · Fan since Aug 2026
                </p>
                <div className="flex flex-wrap items-center gap-[6px]">
                  <span className="h-[18px] rounded-full bg-[#f1f0ec] px-[8px] text-[9px] font-medium text-[#353241] inline-flex items-center">
                    {request.historyLabel}
                  </span>
                  <span className="h-[18px] rounded-full bg-[#fff4e5] px-[8px] text-[9px] font-medium text-[#9a5b00] inline-flex items-center gap-[4px]">
                    <Clock className="size-[9px]" />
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
          <div className="flex flex-col gap-[14px]">
            <div className="flex items-start gap-[10px]">
              <span className="size-[24px] rounded-[7px] bg-[#f1f0ec] flex items-center justify-center shrink-0">
              {request.medium === 'video' ? (
                <Video className="size-[13px] text-[#5f5f69]" />
              ) : (
                <Phone className="size-[13px] text-[#5f5f69]" />
              )}
              </span>
              <div className="flex flex-col gap-[2px]">
                <span className="text-[9px] font-medium text-[#6c6c77]">Call</span>
                <span className="text-[11px] font-semibold text-[#18171d]">
                  {request.medium === 'video' ? 'Video call' : 'Voice call'} ·{' '}
                  {request.durationMinutes} min
                </span>
              </div>
            </div>

            <div className="flex items-start gap-[10px]">
              <span className="size-[24px] rounded-[7px] bg-[#f1f0ec] flex items-center justify-center shrink-0">
                <Calendar className="size-[13px] text-[#5f5f69]" />
              </span>
              <div className="flex flex-col gap-[3px]">
                <span className="text-[9px] font-medium text-[#6c6c77]">When</span>
                <span className="text-[11px] font-semibold text-[#18171d]">
                  {request.dateLabel} · {request.timeRangeLabel} IST
                </span>
                {request.conflictNotice && (
                  <span className="text-[9px] text-[#8A8A96]">{request.conflictNotice}</span>
                )}
              </div>
            </div>

            <div className="flex items-start gap-[10px]">
              <span className="size-[24px] rounded-[7px] bg-[#f1f0ec] flex items-center justify-center shrink-0">
                <CreditCard className="size-[13px] text-[#5f5f69]" />
              </span>
              <div className="flex flex-col gap-[3px]">
                <span className="text-[9px] font-medium text-[#6c6c77]">Payment</span>
                <span className="text-[11px] font-semibold text-[#18171d]">
                  ₹{request.priceInr.toLocaleString('en-IN')} paid
                </span>
                <span className="text-[9px] leading-[13px] text-[#8a8a96]">
                  Held safely until you accept. Refunded to {request.fanName.split(' ')[0]} if
                  declined.
                </span>
              </div>
            </div>
          </div>

          {/* Fan Message */}
          <div className="rounded-[10px] bg-[#f3f4f6] p-[12px] flex flex-col gap-[4px]">
            <span className="text-[9px] font-semibold text-[#353241]">
              Message from {request.fanName.split(' ')[0]}
            </span>
            <p className="text-[10px] leading-[16px] text-[#353241]">
              “{request.note}”
            </p>
          </div>
        </div>

        {/* Sticky Footer Actions */}
        <div className="px-[22px] py-[16px] border-t border-[#f0eeeb] bg-white flex items-center justify-end gap-[8px]">
          <button
            type="button"
            onClick={() => onDeclineClick(request)}
            className="h-[32px] px-[14px] rounded-[8px] border border-[#db332e] bg-white hover:bg-[#fdecec] text-[10px] font-semibold text-[#db332e]"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => onAccept(request)}
            className="h-[32px] px-[14px] rounded-[8px] bg-[#18171d] hover:bg-[#2a2933] text-[10px] font-semibold text-white"
          >
            Accept
          </button>
        </div>
      </aside>
    </div>
  );
}
