import { EventData } from './types';

export interface LogisticsTeamMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  arrivalTime: number | 'custom';
  customArrivalTime?: string;
  responsibilities: string[];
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

export function getDefaultArrivalTime(role: string): number | 'custom' {
  switch (role) {
    case 'Event Lead':
    case 'Setup Coordinator':
    case 'Equipment Manager':
      return -120;
    case 'Registration Lead':
    case 'Tech Support':
    case 'Guest Relations':
      return -60;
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
    name: 'Summer Fitness Pop-up',
    date: new Date().toISOString().split('T')[0] || '',
    time: '09:00',
    eventEndTime: '10:30',
    location: 'Central Park - Fitness Area',
    eventScope: 'team',
    pointOfContact: {
      name: 'Sarah Johnson',
      email: 'sarah@fitnessstudio.com',
      phone: '(555) 123-4567',
    },
    eventPurpose: 'Outdoor fitness class to promote healthy lifestyle',
    teamRoles: ['Event Lead'],
    marketingChannels: ['Social Media', 'Email'],
    ticketingNeeds: 'Free event, registration required',
    gemsDetails: 'N/A',
    specialRequirements: 'Portable equipment, outdoor space, weather backup plan',
    otherNotes: 'Bring water, comfortable workout clothes, and positive energy!',
    eventType: 'popup-class',
    status: 'active',
    createdBy: 'sample-user',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export function createDefaultTeam(eventData: EventData): LogisticsTeamMember[] {
  return [
    {
      id: '1',
      name: eventData.pointOfContact.name,
      email: eventData.pointOfContact.email,
      phone: eventData.pointOfContact.phone,
      role: 'Event Lead',
      arrivalTime: -120,
      responsibilities: ['Overall event coordination', 'Emergency contact'],
    },
    {
      id: '2',
      name: 'Unassigned',
      email: '',
      phone: '',
      role: 'Setup Coordinator',
      arrivalTime: -120,
      responsibilities: ['Set up venue and equipment', 'Manage setup team', 'Coordinate with venue'],
    },
    {
      id: '3',
      name: 'Unassigned',
      email: '',
      phone: '',
      role: 'Activity Lead',
      arrivalTime: -60,
      responsibilities: ['Lead event activities', 'Manage participant engagement', 'Coordinate with coaches'],
    },
    {
      id: '4',
      name: 'Unassigned',
      email: '',
      phone: '',
      role: 'Clean Up Coordinator',
      arrivalTime: 0,
      responsibilities: ['Coordinate cleanup', 'Manage breakdown', 'Ensure venue is left clean'],
    },
  ];
}

export function createDefaultActivities(eventData: EventData): EventActivity[] {
  return [
    {
      id: '1',
      name: 'Event Setup',
      description: 'Set up venue, equipment, and registration area',
      startTime: '2 hours before event',
      endTime: '30 minutes before event',
      leader: eventData.pointOfContact.name,
      location: eventData.location,
      materials: ['Tables', 'Chairs', 'Signage', 'Equipment'],
    },
    {
      id: '2',
      name: 'Registration & Check-in',
      description: 'Welcome participants and manage registration',
      startTime: '30 minutes before event',
      endTime: '15 minutes after start',
      leader: 'TBD',
      location: 'Registration table',
      materials: ['Sign-in sheets', 'Name tags', 'Information packets'],
    },
  ];
}

export function createDefaultSchedule(eventData: EventData): DayOfSchedule[] {
  const eventTime = new Date(`${eventData.date}T${eventData.time}`);
  const isValidDate = !Number.isNaN(eventTime.getTime());

  const minusMinutes = (mins: number, fallback: string) =>
    isValidDate
      ? new Date(eventTime.getTime() - mins * 60 * 1000).toTimeString().slice(0, 5)
      : fallback;

  return [
    {
      id: '1',
      time: minusMinutes(120, '07:00'),
      activity: 'Setup begins',
      location: eventData.location,
      responsible: eventData.pointOfContact.name,
      notes: 'Arrive early to set up venue and equipment',
    },
    {
      id: '2',
      time: minusMinutes(30, '08:30'),
      activity: 'Registration opens',
      location: 'Registration table',
      responsible: 'Registration Lead',
      notes: 'Welcome participants and collect information',
    },
    {
      id: '3',
      time: eventData.time,
      activity: 'Event starts',
      location: eventData.location,
      responsible: eventData.pointOfContact.name,
      notes: 'Main event activities begin',
    },
    {
      id: '4',
      time: eventData.eventEndTime,
      activity: 'Event ends',
      location: eventData.location,
      responsible: 'Cleanup Coordinator',
      notes: 'Begin cleanup and breakdown',
    },
  ];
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
                <strong>${member.name}</strong> - ${member.role}<br>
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
