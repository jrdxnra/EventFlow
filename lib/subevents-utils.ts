import { EventData } from './types';

export type SubEventPhase = 'pre-launch' | 'launch-week' | 'post-launch';

export type SubEventKind =
  | 'literal-walkthrough'
  | 'walkthrough-classes'
  | 'tabling'
  | 'class-session'
  | 'prep-milestone';

export type SubEventStatus = 'planned' | 'confirmed' | 'completed';

export interface SubEventClassSlot {
  id: string;
  day: string;
  time: string;
  className: string;
  instructor: string;
}

export interface SubEvent {
  id: string;
  phase: SubEventPhase;
  kind: SubEventKind;
  title: string;
  date: string;
  endDate?: string;
  timeWindow: string;
  location: string;
  lead: string;
  status: SubEventStatus;
  notes: string;
  classSchedule?: SubEventClassSlot[];
}

export const SUB_EVENT_PHASES: Array<{
  id: SubEventPhase;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'pre-launch',
    label: 'Before Launch (Pre-FDOB)',
    subtitle: 'Site walkthroughs, space testing periods, equipment moves & dry runs',
  },
  {
    id: 'launch-week',
    label: 'Launch Week (FDOB Week)',
    subtitle: 'Daily tabling shifts, micro movement/recovery sessions, classes & activations',
  },
  {
    id: 'post-launch',
    label: 'After Launch (Post-FDOB)',
    subtitle: 'Punchlist follow-ups, user feedback review & steady-state schedule transition',
  },
];

export const SUB_EVENT_KINDS: Array<{
  value: SubEventKind;
  label: string;
  badgeClass: string;
  supportsClassSchedule?: boolean;
}> = [
  {
    value: 'literal-walkthrough',
    label: 'Literal Walkthrough',
    badgeClass: 'bg-amber-100 text-amber-800',
  },
  {
    value: 'walkthrough-classes',
    label: 'Walkthrough w/ Class Schedule',
    badgeClass: 'bg-indigo-100 text-indigo-800',
    supportsClassSchedule: true,
  },
  {
    value: 'tabling',
    label: 'Tabling / Activation',
    badgeClass: 'bg-emerald-100 text-emerald-800',
  },
  {
    value: 'class-session',
    label: 'Class / Micro-Session',
    badgeClass: 'bg-blue-100 text-blue-800',
    supportsClassSchedule: true,
  },
  {
    value: 'prep-milestone',
    label: 'Prep / Follow-Up',
    badgeClass: 'bg-gray-100 text-gray-800',
  },
];

function shiftDate(baseDateStr: string, offsetDays: number): string {
  const base = baseDateStr ? new Date(`${baseDateStr}T12:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return '';
  const d = new Date(base.getTime() + offsetDays * 24 * 60 * 60 * 1000);
  return d.toISOString().split('T')[0] || '';
}

export function createDefaultFdobSubEvents(event: EventData): SubEvent[] {
  const baseDate = event.date || new Date().toISOString().split('T')[0] || '';
  const loc = event.location || 'Main Space';
  const lead = event.pointOfContact?.name || 'Event Lead';

  return [
    {
      id: 'sub-pre-1',
      phase: 'pre-launch',
      kind: 'literal-walkthrough',
      title: 'Initial Site Walkthrough with Facilities (JLL) & WSM',
      date: shiftDate(baseDate, -35),
      timeWindow: '10:00 AM – 11:30 AM',
      location: loc,
      lead,
      status: 'planned',
      notes:
        'Literal physical walkthrough: check flooring, AC/airflow, automatic shades, hydration station, towel bins, mirrors, locker numbers, and emergency signage.',
    },
    {
      id: 'sub-pre-2',
      phase: 'pre-launch',
      kind: 'walkthrough-classes',
      title: 'Space Testing Period (Soft Launch w/ Pilot Class Schedule)',
      date: shiftDate(baseDate, -28),
      endDate: shiftDate(baseDate, -14),
      timeWindow: '8:30 AM – 5:30 PM',
      location: loc,
      lead,
      status: 'planned',
      notes:
        'Run live pilot classes to test equipment flow, audio/Bluetooth, class capacity, and gather Googler FAQs prior to official FDOB.',
      classSchedule: [
        { id: 'cs-1', day: 'Mon / Wed', time: '8:35 AM', className: 'Total Body Performance (TBP)', instructor: 'TBD' },
        { id: 'cs-2', day: 'Mon / Wed', time: '10:50 AM', className: "Coach's Choice", instructor: 'TBD' },
        { id: 'cs-3', day: 'Tue / Thu', time: '12:05 PM', className: 'Total Body Strength (TBS)', instructor: 'TBD' },
      ],
    },
    {
      id: 'sub-pre-3',
      phase: 'pre-launch',
      kind: 'prep-milestone',
      title: 'Final Equipment Setup & Coach Dry Run',
      date: shiftDate(baseDate, -3),
      timeWindow: '1:00 PM – 3:00 PM',
      location: loc,
      lead,
      status: 'planned',
      notes: 'Confirm GUTS equipment delivery, community whiteboard, tablet/clock mount, and tabling giveaways.',
    },
    {
      id: 'sub-week-1',
      phase: 'launch-week',
      kind: 'tabling',
      title: 'FDOB Week Daily Tabling & Giveaways (Mon–Fri)',
      date: baseDate,
      endDate: shiftDate(baseDate, 4),
      timeWindow: '11:00 AM – 2:00 PM',
      location: `${loc} Lobby / High-Traffic Area`,
      lead,
      status: 'planned',
      notes: '2 coaches per shift. Water bottles, stickers, spin wheel, lanyards, pins, and class schedule sign-ups.',
    },
    {
      id: 'sub-week-2',
      phase: 'launch-week',
      kind: 'class-session',
      title: 'FDOB Week Classes & Micro Movement / Recovery Sessions',
      date: baseDate,
      endDate: shiftDate(baseDate, 4),
      timeWindow: '10:00 AM – 6:00 PM',
      location: loc,
      lead,
      status: 'planned',
      notes: 'Daily morning micro movement sessions, midday flagship classes, and afternoon micro recovery sessions.',
      classSchedule: [
        { id: 'fw-1', day: 'Mon–Thu', time: '10:00 AM', className: 'Micro Movement Session', instructor: 'Rotating Coach' },
        { id: 'fw-2', day: 'Mon', time: '11:00 AM', className: "Coach's Choice", instructor: 'TBD' },
        { id: 'fw-3', day: 'Tue / Thu', time: '12:00 PM', className: 'Total Body Performance (TBP)', instructor: 'TBD' },
        { id: 'fw-4', day: 'Wed', time: '12:00 PM', className: 'Total Body Strength (TBS)', instructor: 'TBD' },
        { id: 'fw-5', day: 'Tue / Wed / Thu', time: '4:30 PM', className: 'Afternoon Micro Recovery Session', instructor: 'Rotating Coach' },
      ],
    },
    {
      id: 'sub-week-3',
      phase: 'launch-week',
      kind: 'tabling',
      title: 'Thursday Patio Party / Outdoor Activation',
      date: shiftDate(baseDate, 3),
      timeWindow: '11:00 AM – 2:00 PM',
      location: 'Outdoor Patio (High-Traffic Area)',
      lead,
      status: 'planned',
      notes: 'Relocate tabling to high-traffic patio area for peak engagement.',
    },
    {
      id: 'sub-post-1',
      phase: 'post-launch',
      kind: 'prep-milestone',
      title: 'Post-FDOB Feedback Review & Facilities Punchlist Follow-Up',
      date: shiftDate(baseDate, 7),
      timeWindow: '1:00 PM – 2:00 PM',
      location: loc,
      lead,
      status: 'planned',
      notes: 'Review user wins/concerns, close open Facilities/JLL tickets, and confirm steady-state Appointy class schedule.',
    },
  ];
}
