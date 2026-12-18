import { Mic, MicOff, PhoneOff, Video, VideoOff, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { UpcomingCall } from '../../../types/bookings';
import { FanAvatar } from './FanAvatar';

interface CallLobbyModalProps {
  call: UpcomingCall | null;
  onClose: () => void;
}

export function CallLobbyModal({ call, onClose }: CallLobbyModalProps) {
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(call?.medium === 'video');

  useEffect(() => {
    setMicOn(true);
    setCamOn(call?.medium === 'video');
  }, [call?.id, call?.medium]);

  if (!call) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Call lobby with ${call.fanName}`}
    >
      <div className="w-full max-w-[520px] bg-[#18171d] text-white rounded-[20px] shadow-2xl overflow-hidden border border-white/10">
        <div className="p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#c6ede5]">
                <span className="size-2 rounded-full bg-[#339933]" />
                {call.stage === 'live' ? 'Live Session' : 'Lobby Ready'}
              </span>
              <h2 className="text-[18px] font-semibold mt-0.5">
                {call.medium === 'video' ? 'Video Call' : 'Voice Call'} with {call.fanName}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close call lobby"
              className="size-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="h-[220px] rounded-[14px] bg-[#24232c] border border-white/10 flex flex-col items-center justify-center gap-3">
            <FanAvatar
              name={call.fanName}
              initials={call.avatarInitials}
              className="size-16 rounded-full bg-[#592eff] text-white text-[20px] font-semibold flex items-center justify-center"
            />
            <p className="text-[13.5px] text-white/75">
              {camOn ? 'Camera preview active (demo)' : 'Camera is off'}
            </p>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setMicOn((p) => !p)}
              className={`h-11 px-4 rounded-full inline-flex items-center gap-2 text-[13px] font-semibold ${
                micOn ? 'bg-white/15 text-white' : 'bg-[#db332e] text-white'
              }`}
            >
              {micOn ? <Mic className="size-4" /> : <MicOff className="size-4" />}
              <span>{micOn ? 'Mic On' : 'Muted'}</span>
            </button>

            {call.medium === 'video' && (
              <button
                type="button"
                onClick={() => setCamOn((p) => !p)}
                className={`h-11 px-4 rounded-full inline-flex items-center gap-2 text-[13px] font-semibold ${
                  camOn ? 'bg-white/15 text-white' : 'bg-[#db332e] text-white'
                }`}
              >
                {camOn ? <Video className="size-4" /> : <VideoOff className="size-4" />}
                <span>{camOn ? 'Cam On' : 'Cam Off'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="h-11 px-5 rounded-full bg-[#db332e] hover:bg-[#b82520] text-white inline-flex items-center gap-2 text-[13px] font-semibold"
            >
              <PhoneOff className="size-4" />
              <span>Leave</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
