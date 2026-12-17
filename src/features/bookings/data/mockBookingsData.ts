import type {
  BookingRules,
  CallPricingConfig,
  CallRequest,
  DaySchedule,
  PastCall,
  TimeOffOverride,
  UpcomingCall,
} from '../../../types/bookings';

export const CALL_KPI_STATS = [
  { id: 'live-streams', label: 'Total live streams', value: '1,000', delta: '+12 from last week' },
  { id: 'video-calls', label: 'Total video calls', value: '1,000', delta: '+12 from last week' },
  { id: 'audio-calls', label: 'Total audio calls', value: '1,000', delta: '+12 from last week' },
  { id: 'total-bookings', label: 'Total bookings', value: '1,000', delta: '+12 from last week' },
] as const;

export const INITIAL_CALL_REQUESTS: CallRequest[] = [
  {
    id: 'req_priya',
    fanName: 'Priya Sharma',
    fanHandle: '@priya.wellness',
    avatarInitials: 'PS',
    historyLabel: 'First-time booking',
    medium: 'video',
    durationMinutes: 30,
    priceInr: 1500,
    respondWithinHours: 22,
    dateLabel: 'Thu, Oct 8',
    timeRangeLabel: '4:00 – 4:30 PM',
    conflictNotice: '1 other request for this time · the first you accept wins',
    note: 'Excited to chat about my wellness routine and get feedback on my morning flow.',
    status: 'pending',
  },
  {
    id: 'req_rohan',
    fanName: 'Rohan Mehta',
    fanHandle: '@rohan.lifts',
    avatarInitials: 'RM',
    historyLabel: 'Booked 2 calls before',
    medium: 'voice',
    durationMinutes: 15,
    priceInr: 800,
    respondWithinHours: 40,
    dateLabel: 'Fri, Oct 9',
    timeRangeLabel: '11:00 – 11:15 AM',
    note: 'Quick fitness Q&A, following up on your mobility recovery tips.',
    status: 'pending',
  },
];

export const INITIAL_UPCOMING_CALLS: UpcomingCall[] = [
  {
    id: 'up_kabir',
    dayLabel: 'TODAY',
    dayNumber: '5',
    fanName: 'Kabir Singh',
    fanHandle: '@kabir.s',
    avatarInitials: 'K',
    medium: 'video',
    durationMinutes: 30,
    priceInr: 1500,
    timeRangeLabel: '4:00 – 4:30 PM',
    startsInLabel: 'Starts in 2h 15m',
    stage: 'scheduled',
    note: 'Looking forward to discussing consistency & breathing drills.',
  },
  {
    id: 'up_ananya',
    dayLabel: 'WED',
    dayNumber: '7',
    fanName: 'Ananya Rao',
    fanHandle: '@ananya.rao',
    avatarInitials: 'AR',
    medium: 'voice',
    durationMinutes: 15,
    priceInr: 800,
    timeRangeLabel: '6:00 – 6:15 PM',
    stage: 'scheduled',
    note: 'Quick check-in on posture and desk stretches.',
  },
  {
    id: 'up_meera',
    dayLabel: 'SAT',
    dayNumber: '10',
    fanName: 'Meera Iyer',
    fanHandle: '@meera.iyer',
    avatarInitials: 'MI',
    medium: 'video',
    durationMinutes: 30,
    priceInr: 1500,
    timeRangeLabel: '12:00 – 12:30 PM',
    stage: 'scheduled',
    note: '1:1 yoga form review and weekly schedule planning.',
  },
];

export const INITIAL_PAST_CALLS: PastCall[] = [
  {
    id: 'past_1',
    dateLabel: 'Mon, Oct 2 · 5:00 – 5:30 PM',
    fanName: 'Devika Nair',
    medium: 'video',
    durationMinutes: 30,
    priceInr: 1500,
    outcome: 'Completed',
  },
  {
    id: 'past_2',
    dateLabel: 'Sat, Sep 30 · 11:00 – 11:15 AM',
    fanName: 'Arjun Verma',
    medium: 'voice',
    durationMinutes: 15,
    priceInr: 800,
    outcome: 'Completed',
  },
];

export const INITIAL_WEEKLY_SCHEDULE: DaySchedule[] = [
  {
    key: 'monday',
    label: 'Monday',
    enabled: true,
    blocks: [
      { id: 'mon_1', start: '10:00 AM', end: '1:00 PM' },
      { id: 'mon_2', start: '3:00 PM', end: '6:00 PM' },
    ],
  },
  {
    key: 'tuesday',
    label: 'Tuesday',
    enabled: true,
    blocks: [
      { id: 'tue_1', start: '10:00 AM', end: '1:00 PM' },
      { id: 'tue_2', start: '2:00 PM', end: '6:00 PM' },
    ],
  },
  {
    key: 'wednesday',
    label: 'Wednesday',
    enabled: true,
    blocks: [{ id: 'wed_1', start: '10:00 AM', end: '6:00 PM' }],
  },
  {
    key: 'thursday',
    label: 'Thursday',
    enabled: true,
    blocks: [
      { id: 'thu_1', start: '11:00 AM', end: '1:00 PM' },
      { id: 'thu_2', start: '2:00 PM', end: '6:00 PM' },
    ],
  },
  {
    key: 'friday',
    label: 'Friday',
    enabled: true,
    blocks: [{ id: 'fri_1', start: '10:00 AM', end: '4:00 PM' }],
  },
  {
    key: 'saturday',
    label: 'Saturday',
    enabled: false,
    blocks: [],
  },
  {
    key: 'sunday',
    label: 'Sunday',
    enabled: false,
    blocks: [],
  },
];

export const INITIAL_TIME_OFF: TimeOffOverride[] = [
  {
    id: 'off_1',
    monthLabel: 'OCT',
    dayRangeLabel: '15–18',
    note: 'Travelling',
    subtitle: 'Unavailable all day',
  },
];

export const RECOMMENDED_BOOKING_RULES: BookingRules = {
  breakMinutes: '15 min',
  noticeHours: '24 hours',
  bookAheadDays: '30 days ahead',
};

export const INITIAL_PRICING_CONFIG: CallPricingConfig = {
  video30Inr: 1500,
  voice15Inr: 800,
  brandCollabInr: 5000,
};
