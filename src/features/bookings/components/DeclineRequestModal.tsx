import { Info, X } from 'lucide-react';
import { useState } from 'react';
import type { CallRequest } from '../../../types/bookings';

interface DeclineRequestModalProps {
  request: CallRequest | null;
  onCancel: () => void;
  onConfirmDecline: (req: CallRequest, reason: string, note: string, sendLink: boolean) => void;
}

const DECLINE_REASONS = [
  'I’m not available then',
  'Not something I offer',
  'Fully booked this week',
  'Other',
];

export function DeclineRequestModal({
  request,
  onCancel,
  onConfirmDecline,
}: DeclineRequestModalProps) {
  const [selectedReason, setSelectedReason] = useState(DECLINE_REASONS[0]);
  const [note, setNote] = useState('');
  const [sendBookingLink, setSendBookingLink] = useState(true);

  if (!request) return null;

  const firstName = request.fanName.split(' ')[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="decline-modal-title"
    >
      <div className="w-full max-w-[560px] bg-white rounded-[16px] shadow-[0px_12px_40px_0px_rgba(0,0,0,0.22)] border border-[#e2e0e6] overflow-hidden">
        <div className="p-6 sm:p-[28px] flex flex-col gap-[20px]">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-[4px]">
              <h2 id="decline-modal-title" className="text-[20px] font-semibold text-[#18171d]">
                Decline {firstName}’s request?
              </h2>
              <p className="text-[13px] text-[#5f5f69]">
                {request.dateLabel} · {request.timeRangeLabel.split('–')[0].trim()} ·{' '}
                {request.medium === 'video' ? 'Video' : 'Voice'} · {request.durationMinutes} min · ₹
                {request.priceInr.toLocaleString('en-IN')}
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

          {/* Reason Chips */}
          <div className="flex flex-col gap-[10px]">
            <span className="text-[13px] font-semibold text-[#18171d]">Reason</span>
            <div className="flex flex-wrap gap-[8px]">
              {DECLINE_REASONS.map((reason) => {
                const active = selectedReason === reason;
                return (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setSelectedReason(reason)}
                    className={`h-[34px] px-[13px] rounded-full text-[13px] font-medium border transition-colors ${
                      active
                        ? 'bg-[#18171d] text-white border-[#18171d]'
                        : 'bg-white text-[#353241] border-[#e2e0e6] hover:bg-[#fafaf8]'
                    }`}
                  >
                    {reason}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Note */}
          <div className="flex flex-col gap-[6px]">
            <div className="flex items-center gap-1.5">
              <label htmlFor="decline-note" className="text-[13px] font-semibold text-[#18171d]">
                Message for {firstName}
              </label>
              <span className="text-[13px] text-[#6c6c77]">(optional)</span>
            </div>
            <p className="text-[12.5px] text-[#5f5f69]">
              {firstName} will see this. A short note on why helps.
            </p>
            <div className="relative">
              <textarea
                id="decline-note"
                maxLength={300}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={`e.g. “So sorry ${firstName}, I’m travelling that day — would love to chat another time!”`}
                className="w-full rounded-[8px] border border-[#e2e0e6] focus:border-[#18171d] outline-none p-[12px] pb-[30px] text-[13.5px] text-[#18171d] placeholder:text-[#6c6c77] resize-none"
              />
              <span className="absolute bottom-[9px] right-[12px] text-[11.5px] text-[#6c6c77] pointer-events-none">
                {note.length} / 300
              </span>
            </div>
          </div>

          {/* Reschedule Link Checkbox */}
          <label className="flex items-start gap-[10px] cursor-pointer">
            <input
              type="checkbox"
              checked={sendBookingLink}
              onChange={(e) => setSendBookingLink(e.target.checked)}
              className="mt-1 size-[16px] accent-[#18171d] rounded"
            />
            <span className="flex flex-col gap-[2px]">
              <span className="text-[13.5px] font-medium text-[#18171d]">
                Send my booking link so {firstName} can pick another time
              </span>
              <span className="text-[12px] text-[#5f5f69]">
                They’ll see your open times for the next 30 days.
              </span>
            </span>
          </label>

          {/* Refund Banner */}
          <div className="rounded-[10px] bg-[#fafaf8] border border-[#f0eeeb] px-[14px] py-[10px] flex items-center gap-[10px]">
            <Info className="size-[15px] text-[#5f5f69] shrink-0" />
            <span className="text-[13px] text-[#353241]">
              {firstName} gets her ₹{request.priceInr.toLocaleString('en-IN')} back automatically.
              {' '}The slot opens up for others.
            </span>
          </div>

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
              onClick={() => onConfirmDecline(request, selectedReason, note, sendBookingLink)}
              className="h-[40px] px-[18px] rounded-[8px] bg-[#db332e] hover:bg-[#b82520] text-[14px] font-semibold text-white"
            >
              Decline request
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
