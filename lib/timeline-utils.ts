import { MultiProfileEventData } from './firebase-multi-profile';
import { TimelineItem } from './types';

export function generateTimelineForEvent(eventData: MultiProfileEventData): TimelineItem[] {
  if (!eventData.date) return [];

  const eventDate = new Date(eventData.date);
  if (Number.isNaN(eventDate.getTime())) return [];

  const timeline: TimelineItem[] = [];
  let idCounter = 1;

  const daysBefore = (days: number) =>
    new Date(eventDate.getTime() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0] || '';

  if (eventData.marketingChannels.includes('media')) {
    timeline.push({
      id: `${eventData.id}-${idCounter++}`,
      title: 'Create Social Media Content',
      description: 'Design and schedule social media posts for event promotion',
      dueDate: daysBefore(30),
      dueTime: '07:00',
      category: 'marketing',
      status: 'pending',
      priority: 'high',
    });
  }

  if (eventData.marketingChannels.includes('flyers')) {
    timeline.push({
      id: `${eventData.id}-${idCounter++}`,
      title: 'Design and Print Flyers',
      description: 'Create event flyers and arrange printing',
      dueDate: daysBefore(30),
      dueTime: '07:00',
      category: 'marketing',
      status: 'pending',
      priority: 'high',
    });
  }

  if (eventData.ticketingNeeds === 'yes') {
    timeline.push({
      id: `${eventData.id}-${idCounter++}`,
      title: 'Submit GEMS Ticket',
      description: `Request: ${eventData.gemsDetails || 'Tables, chairs, and supplies'}`,
      dueDate: daysBefore(21),
      dueTime: '07:00',
      category: 'logistics',
      status: 'pending',
      priority: 'high',
    });
  }

  if (eventData.marketingChannels.includes('email')) {
    timeline.push({
      id: `${eventData.id}-${idCounter++}`,
      title: 'Send Email Campaign',
      description: 'Send promotional emails to target audience',
      dueDate: daysBefore(14),
      dueTime: '07:00',
      category: 'marketing',
      status: 'pending',
      priority: 'high',
    });
  }

  timeline.push({
    id: `${eventData.id}-${idCounter++}`,
    title: 'Prepare Event Materials',
    description: 'Gather all materials, signage, and equipment',
    dueDate: daysBefore(7),
    dueTime: '07:00',
    category: 'preparation',
    status: 'pending',
    priority: 'medium',
  });

  timeline.push({
    id: `${eventData.id}-${idCounter++}`,
    title: 'Final Venue Walkthrough',
    description: 'Visit venue to confirm setup and logistics',
    dueDate: daysBefore(3),
    dueTime: '07:00',
    category: 'logistics',
    status: 'pending',
    priority: 'high',
  });

  timeline.push({
    id: `${eventData.id}-${idCounter++}`,
    title: 'Team Briefing',
    description: 'Meet with team to review roles and responsibilities',
    dueDate: daysBefore(1),
    dueTime: '07:00',
    category: 'preparation',
    status: 'pending',
    priority: 'high',
  });

  timeline.push({
    id: `${eventData.id}-${idCounter++}`,
    title: 'Event Setup',
    description: 'Arrive early to set up venue and equipment',
    dueDate: eventData.date || '',
    dueTime: '07:00',
    category: 'execution',
    status: 'pending',
    priority: 'high',
  });

  return timeline.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
}

export function buildTimelinesForEvents(
  events: MultiProfileEventData[]
): Record<string, TimelineItem[]> {
  const timelineData: Record<string, TimelineItem[]> = {};
  for (const event of events) {
    if (event.timelineItems && event.timelineItems.length > 0) {
      timelineData[event.id] = event.timelineItems.map((item, index) =>
        /^\d+$/.test(item.id) ? { ...item, id: `${event.id}-${index + 1}` } : item
      );
    } else {
      timelineData[event.id] = generateTimelineForEvent(event);
    }
  }
  return timelineData;
}
