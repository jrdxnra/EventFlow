import { ANCHOR_EVENTS, BASE_POPUP_EQUIPMENT, CHALLENGE_KITS } from './event-constants';
import { EventData } from './types';

export type CoachConfirmationStatus = 'pending' | 'confirmed' | 'declined';

export interface LogisticsTeamMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  arrivalTime: number | 'custom';
  customArrivalTime?: string;
  responsibilities: string[];
  status?: CoachConfirmationStatus;
}

export interface EventActivity {
  id: string;
  name: string;
  description: string;
  startTime: string;
  endTime: string;
  leader: string;
  location: string;
  materials: string[];
}

export interface DayOfSchedule {
  id: string;
  time: string;
  activity: string;
  location: string;
  responsible: string;
  notes: string;
}

export interface LogisticsContact {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  category: 'team' | 'venue' | 'emergency' | 'vendor' | 'other';
  notes?: string;
}

export interface KeyContact {
  name: string;
  email: string;
  phone: string;
  notes: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  category: 'hardware' | 'equipment' | 'branding' | 'prizes';
  packed: boolean;
}

export function getDefaultArrivalTime(role: string): number | 'custom' {
  switch (role) {
    case 'Event Lead':
    case 'Setup Coordinator':
    case 'Equipment Manager':
      return -120;
    case 'Check-In & Outreach':
    case 'Registration Lead':
    case 'Tech Support':
    case 'Guest Relations':
      return -60;
    case 'Physical Station Coach':
    case 'Mental Station Coach':
    case 'Leaderboard & Giveaways':
    case 'Proactive / Floater':
    case 'Activities Coordinator':
    case 'Safety Monitor':
    case 'Photography/Media':
      return -30;
    case 'Cleanup Coordinator':
      return 0;
    default:
      return -60;
  }
}

export function getDefaultResponsibilitiesForRole(role: string): string[] {
  switch (role) {
    case 'Event Lead':
      return ['Overall event coordination', 'Coach rotation & energy', 'Emergency contact'];
    case 'Check-In & Outreach':
      return [
        'Man badge reader table and ensure Googlers badge in',
        'Actively invite passersby to try a 60-second challenge',
        'Answer questions about coaching programs and classes',
      ];
    case 'Physical Station Coach':
      return [
        'Guide participants safely through setup & movement cues',
        'Run countdown timer and keep energy high',
        'Call out final scores to the Leaderboard Coach',
      ];
    case 'Mental Station Coach':
      return [
        'Explain and run the mental/reactive challenge station',
        'Track time/accuracy scores and keep lines moving',
      ];
    case 'Leaderboard & Giveaways':
      return [
        'Log physical and mental scores on the main whiteboard',
        'Hand out rank stickers and giveaway prizes',
      ];
    case 'Proactive / Floater':
      return ['Actively engage passersby', 'Cover station rotations and breaks'];
    case 'Setup Coordinator':
      return ['Set up venue and equipment', 'Coordinate GEMS tables/chairs'];
    case 'Cleanup Coordinator':
      return ['Coordinate equipment pack-up', 'Collect final leaderboard photos'];
    default:
      return [`Support ${role} duties`];
  }
}

export function getArrivalTimeLabel(
  arrivalTime: number | 'custom' | string,
  customArrivalTime?: string
): string {
  if (arrivalTime === 'custom') {
    return customArrivalTime ? `Custom (${customArrivalTime})` : 'Custom time';
  }
  if (typeof arrivalTime === 'string') {
    return arrivalTime;
  }
  switch (arrivalTime) {
    case -180:
      return '3 hours before';
    case -120:
      return '2 hours before';
    case -60:
      return '1 hour before';
    case -30:
      return '30 minutes before';
    case 0:
      return 'At event start';
    default:
      return 'Custom time';
  }
}

export function getArrivalTimeDropdownValue(arrivalTime: number | 'custom' | string): string {
  if (arrivalTime === 'custom') return 'custom';
  if (typeof arrivalTime === 'string') {
    switch (arrivalTime) {
      case '3 hours before':
        return '-180';
      case '2 hours before':
        return '-120';
      case '1 hour before':
        return '-60';
      case '30 minutes before':
        return '-30';
      case 'At event start':
        return '0';
      default:
        return 'custom';
    }
  }
  return arrivalTime.toString();
}

export function loadSampleEvent(): EventData {
  return {
    id: 'popup-fitness-class',
    name: 'GROX Preview Pop-Up',
    date: new Date().toISOString().split('T')[0] || '',
    time: '12:30',
    eventEndTime: '14:30',
    location: 'TM3 / Pickleball Court',
    eventScope: 'team',
    pointOfContact: {
      name: 'Event Lead',
      email: 'lead@example.com',
      phone: '(555) 123-4567',
    },
    eventPurpose: 'Drive engagement and awareness for upcoming GROX event with quick physical & mental challenges.',
    teamRoles: [
      'Event Lead',
      'Check-In & Outreach',
      'Physical Station Coach',
      'Mental Station Coach',
      'Leaderboard & Giveaways',
    ],
    marketingChannels: ['media', 'email', 'collaborations'],
    ticketingNeeds: 'yes',
    gemsDetails: '2x 6ft tables',
    specialRequirements: 'Badge reader + laptop, whiteboard, GFit signage',
    otherNotes: 'Low barrier work-attire friendly challenges.',
    eventType: 'popup-class',
    anchorEvent: 'grox',
    challengeKits: ['rower-15s-sprint', 'quick-tap-reaction-board'],
    status: 'active',
    createdBy: 'sample-user',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export function createDefaultTeam(eventData: EventData): LogisticsTeamMember[] {
  const roles =
    eventData.teamRoles && eventData.teamRoles.length > 0
      ? eventData.teamRoles
      : ['Event Lead', 'Setup Coordinator', 'Activities Coordinator', 'Cleanup Coordinator'];

  return roles.map((role, index) => {
    const isLead = role === 'Event Lead' || index === 0;
    return {
      id: `${index + 1}`,
      name: isLead && eventData.pointOfContact?.name ? eventData.pointOfContact.name : 'Unassigned',
      email: isLead ? eventData.pointOfContact?.email || '' : '',
      phone: isLead ? eventData.pointOfContact?.phone || '' : '',
      role,
      arrivalTime: getDefaultArrivalTime(role),
      responsibilities: getDefaultResponsibilitiesForRole(role),
      status: isLead && eventData.pointOfContact?.name ? 'confirmed' : 'pending',
    };
  });
}

export function createDefaultActivities(eventData: EventData): EventActivity[] {
  const kitActivities: EventActivity[] = (eventData.challengeKits || [])
    .map((kitId, idx) => {
      const kit = CHALLENGE_KITS.find((k) => k.id === kitId);
      if (!kit) return null;
      return {
        id: `kit-${idx + 1}`,
        name: `${kit.category === 'physical' ? 'Physical Station' : 'Mental Station'}: ${kit.name}`,
        description: `${kit.summary} (${kit.duration} • Score: ${kit.scoringMetric})`,
        startTime: eventData.time || 'Event start',
        endTime: eventData.eventEndTime || 'Event end',
        leader: kit.category === 'physical' ? 'Physical Station Coach' : 'Mental Station Coach',
        location: eventData.location,
        materials: kit.equipment,
      };
    })
    .filter((item): item is EventActivity => item !== null);

  if (kitActivities.length > 0) {
    return [
      {
        id: 'checkin-1',
        name: 'Check-In & Proactive Outreach',
        description: 'Badge in participants, intro the challenge options, and share upcoming GFit offerings.',
        startTime: eventData.time || 'Event start',
        endTime: eventData.eventEndTime || 'Event end',
        leader: 'Check-In & Outreach',
        location: eventData.location,
        materials: ['1 Laptop + Badge Reader', 'QR Code & Go-Link Cards', 'GFit / H+P Table Cloth'],
      },
      ...kitActivities,
    ];
  }

  return [
    {
      id: '1',
      name: 'Event Setup',
      description: 'Set up venue, equipment, and registration area',
      startTime: '30 minutes before event',
      endTime: 'At event start',
      leader: eventData.pointOfContact.name,
      location: eventData.location,
      materials: ['Tables', 'Chairs', 'Signage', 'Equipment'],
    },
    {
      id: '2',
      name: 'Registration & Check-in',
      description: 'Welcome participants and manage registration',
      startTime: 'At event start',
      endTime: 'Event end',
      leader: 'TBD',
      location: 'Registration table',
      materials: ['Badge reader + laptop', 'Signage', 'Giveaways'],
    },
  ];
}

export function createDefaultEquipmentChecklist(eventData: EventData): EquipmentItem[] {
  const seen = new Set<string>();
  const items: EquipmentItem[] = [];

  const categorize = (name: string): EquipmentItem['category'] => {
    const lower = name.toLowerCase();
    if (lower.includes('laptop') || lower.includes('badge') || lower.includes('timer')) {
      return 'hardware';
    }
    if (
      lower.includes('cloth') ||
      lower.includes('sign') ||
      lower.includes('qr') ||
      lower.includes('whiteboard')
    ) {
      return 'branding';
    }
    if (lower.includes('prize') || lower.includes('sticker') || lower.includes('sample')) {
      return 'prizes';
    }
    return 'equipment';
  };

  const addItem = (name: string) => {
    const normalized = name.trim();
    if (!normalized || seen.has(normalized.toLowerCase())) return;
    seen.add(normalized.toLowerCase());
    items.push({
      id: `eq-${items.length + 1}`,
      name: normalized,
      category: categorize(normalized),
      packed: false,
    });
  };

  if (eventData.eventType === 'popup-class' || (eventData.challengeKits || []).length > 0) {
    BASE_POPUP_EQUIPMENT.forEach(addItem);
  }

  for (const kitId of eventData.challengeKits || []) {
    const kit = CHALLENGE_KITS.find((k) => k.id === kitId);
    kit?.equipment.forEach(addItem);
  }

  return items;
}

export function createDefaultSchedule(eventData: EventData): DayOfSchedule[] {
  const eventTime = new Date(`${eventData.date}T${eventData.time}`);
  const isValidDate = !Number.isNaN(eventTime.getTime());

  const shiftMinutes = (mins: number, fallback: string) =>
    isValidDate
      ? new Date(eventTime.getTime() + mins * 60 * 1000).toTimeString().slice(0, 5)
      : fallback;

  return [
    {
      id: '1',
      time: shiftMinutes(-30, '12:00'),
      activity: 'Setup Window',
      location: eventData.location,
      responsible: eventData.pointOfContact.name || 'Event Lead',
      notes: 'Equipment placement, table setup, badge reader check, leaderboard whiteboard prep',
    },
    {
      id: '2',
      time: eventData.time || '12:30',
      activity: 'Event Execution Begins',
      location: eventData.location,
      responsible: eventData.pointOfContact.name || 'Event Lead',
      notes: 'Active staffing, participant engagement, challenge runs, and score tracking',
    },
    {
      id: '3',
      time: eventData.eventEndTime || '14:30',
      activity: 'Teardown & Cleanup',
      location: eventData.location,
      responsible: 'Cleanup Coordinator',
      notes: 'Equipment pack-up, final leaderboard photo, and recap notes',
    },
  ];
}

export function generateCoachBriefEmail(
  event: EventData,
  teamMembers: LogisticsTeamMember[],
  activities: EventActivity[],
  schedule: DayOfSchedule[],
  equipment: EquipmentItem[]
): { subject: string; body: string } {
  const anchor = ANCHOR_EVENTS.find((a) => a.value === event.anchorEvent);
  const subject = `${event.name}${anchor ? ` (${anchor.shortLabel} Lead-Up)` : ''} - Staffing & Logistics Guide`;

  const sortedSchedule = [...schedule].sort((a, b) => a.time.localeCompare(b.time));
  const scheduleLines = sortedSchedule
    .map((item) => `  • ${item.time} — ${item.activity}${item.notes ? `: ${item.notes}` : ''}`)
    .join('\n');

  const roleLines = teamMembers
    .map((member) => {
      const statusTag =
        member.name === 'Unassigned'
          ? '[OPEN SLOT]'
          : member.status === 'confirmed'
            ? '[Confirmed]'
            : member.status === 'declined'
              ? '[Needs Coverage]'
              : '[Pending Confirmation]';
      const arrival = getArrivalTimeLabel(member.arrivalTime, member.customArrivalTime);
      const resp = member.responsibilities.length
        ? `\n    - ${member.responsibilities.join('\n    - ')}`
        : '';
      return `  • ${member.role}: ${member.name} ${statusTag} (Arrive: ${arrival})${resp}`;
    })
    .join('\n');

  const stationLines = activities
    .map((act) => `  • ${act.name} — ${act.description}`)
    .join('\n');

  const equipmentLines = equipment.length
    ? equipment.map((item) => `  • [${item.packed ? 'x' : ' '}] ${item.name}`).join('\n')
    : '  • Standard pop-up kit';

  const body = `Hi team,

I'm reaching out to share the details and staffing responsibilities for our upcoming event: ${event.name}.${anchor ? `\nSeries / Anchor Event: ${anchor.label}` : ''}

Event Details & Schedule
• Date: ${event.date || 'TBD'}
• Location: ${event.location || 'TBD'}
• Event Time: ${event.time || 'TBD'} – ${event.eventEndTime || 'TBD'}
${scheduleLines ? `\nDay-of Timeline:\n${scheduleLines}` : ''}

Coach Role Breakdown
${roleLines || '  • Roles TBD'}
${stationLines ? `\nChallenge Stations & Flow\n${stationLines}` : ''}

Equipment & Supplies Checklist
${equipmentLines}

Please review your assigned role above and reply to confirm your availability for the setup and execution windows. If you have any questions or format suggestions, reach out to ${event.pointOfContact?.name || 'the Event Lead'}${event.pointOfContact?.email ? ` (${event.pointOfContact.email})` : ''}.

Best,
${event.pointOfContact?.name || 'GFit Events Team'}`;

  return { subject, body };
}

export function printEventSchedule(
  event: EventData,
  dayOfSchedule: DayOfSchedule[],
  teamMembers: LogisticsTeamMember[],
  activities: EventActivity[]
): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const printContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Day-of Schedule - ${event.name}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
          .event-title { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
          .event-details { font-size: 14px; color: #666; margin-bottom: 10px; }
          .schedule-item { display: flex; margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px; }
          .time { font-weight: bold; min-width: 80px; font-size: 16px; }
          .activity { flex: 1; }
          .activity-title { font-weight: bold; font-size: 16px; margin-bottom: 5px; }
          .activity-details { font-size: 14px; color: #666; }
          .section { margin-top: 32px; }
          .section-title { font-size: 18px; font-weight: bold; margin-bottom: 15px; border-bottom: 1px solid #333; padding-bottom: 5px; }
          .item { margin-bottom: 10px; }
          @page { margin: 1in; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="event-title">${event.name}</div>
          <div class="event-details">${event.date} • ${event.time} - ${event.eventEndTime} • ${event.location}</div>
          <div class="event-details">Contact: ${event.pointOfContact.name} (${event.pointOfContact.email})</div>
        </div>

        <div class="section">
          <div class="section-title">Day-of Schedule</div>
          ${dayOfSchedule
            .map(
              (item) => `
            <div class="schedule-item">
              <div class="time">${item.time}</div>
              <div class="activity">
                <div class="activity-title">${item.activity}</div>
                <div class="activity-details">${item.location} • ${item.responsible}</div>
                ${item.notes ? `<div class="activity-details">${item.notes}</div>` : ''}
              </div>
            </div>
          `
            )
            .join('')}
        </div>

        ${
          teamMembers.length > 0
            ? `
          <div class="section">
            <div class="section-title">Team Roles & Responsibilities</div>
            ${teamMembers
              .map(
                (member) => `
              <div class="item">
                <strong>${member.name}</strong> - ${member.role} (${member.status || 'pending'})<br>
                ${member.email} • ${member.phone}<br>
                <em>Arrival: ${getArrivalTimeLabel(member.arrivalTime, member.customArrivalTime)}</em><br>
                <em>Responsibilities: ${member.responsibilities.join(', ')}</em>
              </div>
            `
              )
              .join('')}
          </div>
        `
            : ''
        }

        ${
          activities.length > 0
            ? `
          <div class="section">
            <div class="section-title">Event Activities</div>
            ${activities
              .map(
                (activity) => `
              <div class="item">
                <strong>${activity.name}</strong><br>
                ${activity.description}<br>
                <em>Time: ${activity.startTime} - ${activity.endTime}</em><br>
                <em>Location: ${activity.location}</em><br>
                <em>Leader: ${activity.leader}</em><br>
                <em>Materials: ${activity.materials.join(', ')}</em>
              </div>
            `
              )
              .join('')}
          </div>
        `
            : ''
        }

        <div class="section">
          <div class="section-title">Emergency Contacts</div>
          <div class="item">
            <strong>Event Lead:</strong> ${event.pointOfContact.name} - ${event.pointOfContact.phone}
          </div>
          ${teamMembers
            .filter(
              (m) =>
                (m.role.toLowerCase().includes('lead') ||
                  m.role.toLowerCase().includes('coordinator')) &&
                m.name !== event.pointOfContact.name
            )
            .map(
              (member) => `
            <div class="item">
              <strong>${member.role}:</strong> ${member.name} - ${member.phone}
            </div>
          `
            )
            .join('')}
        </div>
      </body>
    </html>
  `;

  printWindow.document.write(printContent);
  printWindow.document.close();
  printWindow.onload = () => {
    printWindow.print();
    printWindow.close();
  };
}
