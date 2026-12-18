export type CallMedium = 'video' | 'voice';

export type RequestStatus = 'pending' | 'accepted' | 'declined' | 'refunded';

export type UpcomingCallStage = 'scheduled' | 'join_window' | 'live';

export interface CallRequest {
  id: string;
  fanName: string;
  fanHandle: string;
  avatarInitials: string;
  historyLabel: string;
  medium: CallMedium;
  durationMinutes: number;
  priceInr: number;
  respondWithinHours: number;
  dateLabel: string;
  timeRangeLabel: string;
  conflictNotice?: string;
  note: string;
  status: RequestStatus;
}

export interface UpcomingCall {
  id: string;
  dayLabel: string;
  dayNumber: string;
  fanName: string;
  fanHandle: string;
  avatarInitials: string;
  medium: CallMedium;
  durationMinutes: number;
  priceInr: number;
  timeRangeLabel: string;
  startsInLabel?: string;
  stage: UpcomingCallStage;
  note?: string;
}

export interface PastCall {
  id: string;
  dateLabel: string;
  fanName: string;
  medium: CallMedium;
  durationMinutes: number;
  priceInr: number;
  outcome: 'Completed' | 'Declined · Refunded';
}

export type DayKey =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface TimeBlock {
  id: string;
  start: string;
  end: string;
}

export interface DaySchedule {
  day: DayKey;
  enabled: boolean;
  blocks: TimeBlock[];
}

export interface TimeOffOverride {
  id: string;
  monthLabel: string;
  year: number;
  daysLabel: string;
  title: string;
  subtitle: string;
  startDay: number;
  endDay: number;
}

export interface BookingRules {
  breakMinutes: string;
  noticeHours: string;
  bookAheadDays: string;
}

export interface PricingConfig {
  video30Price: number;
  voice15Price: number;
  videoEnabled: boolean;
  voiceEnabled: boolean;
}
