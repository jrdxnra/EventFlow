'use client';

import { motion } from 'framer-motion';
import { Calendar, Plus, ChevronLeft, ChevronRight, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect, useMemo, useRef } from 'react';

import EventSidebar from '@/components/Sidebar';
import UserProfile from '@/components/UserProfile';
import EventInfoModal from '@/components/dashboard/EventInfoModal';
import TimelineItemModal from '@/components/dashboard/TimelineItemModal';
import { useAuth } from '@/contexts/AuthContext';
import {
  useCoachesQuery,
  useEventsQuery,
  useInvalidateEventFlowQueries,
} from '@/hooks/useFirestoreQueries';
import { getEventLogistics } from '@/lib/firebase-coaches';
import { updateEvent, updateEventTimelineItem } from '@/lib/firebase-events';
import { deleteEvent, MultiProfileEventData } from '@/lib/firebase-multi-profile';
import { TeamMember } from '@/lib/role-utils';
import { buildTimelinesForEvents } from '@/lib/timeline-utils';
import { EventData, TimelineItem } from '@/lib/types';


interface GanttItem {
  id: string;
  eventId: string;
  eventName: string;
  task: string;
  start: Date;
  end: Date;
  category: 'marketing' | 'logistics' | 'preparation' | 'execution';
  status: 'pending' | 'completed';
  eventColor: string;
}

interface CalendarEvent extends EventData {
  isTimelineItem?: boolean;
}

export default function Home() {
  const { user: currentUser, isLoading: authLoading, isTeamMode } = useAuth();
  const { data: fetchedEvents = [], isLoading: eventsLoading } = useEventsQuery();
  const { data: coaches = [] } = useCoachesQuery();
  const { invalidateEvents } = useInvalidateEventFlowQueries();

  const [events, setEvents] = useState<MultiProfileEventData[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'calendar' | 'gantt'>('calendar');

  const [expandedTimelines, setExpandedTimelines] = useState<Set<string>>(new Set());
  const [collapsedEventGroups, setCollapsedEventGroups] = useState<Set<string>>(new Set());
  const [eventTimelines, setEventTimelines] = useState<Record<string, TimelineItem[]>>({});

  const [showEventInfoModal, setShowEventInfoModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventData | null>(null);
  const [showTimelineItemModal, setShowTimelineItemModal] = useState(false);
  const [selectedTimelineItem, setSelectedTimelineItem] = useState<TimelineItem | null>(null);
  const [selectedTimelineEventId, setSelectedTimelineEventId] = useState<string>('');

  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);

  const isLoading = authLoading || (!!currentUser && eventsLoading);

  useEffect(() => {
    setEvents(fetchedEvents);
    setEventTimelines(buildTimelinesForEvents(fetchedEvents));
  }, [fetchedEvents]);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    return { daysInMonth, startingDayOfWeek };
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
  };





  const openEventInfoModal = async (event: EventData) => {
    setSelectedEvent(event);
    setShowEventInfoModal(true);
    
    // Load team members for this event to get role assignments
    try {
      const logisticsData = await getEventLogistics(event.id);
      if (logisticsData && logisticsData.teamMembers) {
        setTeamMembers(logisticsData.teamMembers);
      } else {
        // No team members assigned yet, clear the state
        setTeamMembers([]);
      }
    } catch (error) {
      console.error('Error loading team members for event:', error);
      setTeamMembers([]);
    }
  };



  const closeEventInfoModal = () => {
    setShowEventInfoModal(false);
    setSelectedEvent(null);
  };

  const openTimelineItemModal = (timelineItem: TimelineItem, eventId: string) => {
    setSelectedTimelineItem(timelineItem);
    setSelectedTimelineEventId(eventId);
    setShowTimelineItemModal(true);
  };

  const closeTimelineItemModal = () => {
    setShowTimelineItemModal(false);
    setSelectedTimelineItem(null);
    setSelectedTimelineEventId('');
  };

  const handleSelectedEventUpdate = async () => {
    if (!selectedEvent) return;

    try {
      await updateEvent(selectedEvent.id, selectedEvent);
      setEvents((prevEvents) =>
        prevEvents.map((event) =>
          event.id === selectedEvent.id
            ? ({ ...selectedEvent, profileType: event.profileType } as MultiProfileEventData)
            : event
        )
      );
      await invalidateEvents();
      closeEventInfoModal();
    } catch (error: any) {
      console.error('Error updating event:', error);
      if (error.message?.includes('No document to update') || error.code === 'not-found') {
        alert('This event no longer exists. Refreshing events...');
        await invalidateEvents();
        closeEventInfoModal();
      } else {
        alert(`Failed to update event: ${error.message || 'Please try again.'}`);
      }
    }
  };

  const handleTimelineItemUpdate = async () => {
    if (!selectedTimelineItem || !selectedTimelineEventId) return;

    try {
      const timeline = eventTimelines[selectedTimelineEventId];
      if (!timeline) throw new Error('Timeline not found');
      const updatedTimeline = timeline.map((t) =>
        t.id === selectedTimelineItem.id ? selectedTimelineItem : t
      );

      setEventTimelines((prev) => ({
        ...prev,
        [selectedTimelineEventId]: updatedTimeline,
      }));
      await updateEventTimelineItem(selectedTimelineEventId, updatedTimeline);
      await invalidateEvents();
      closeTimelineItemModal();
    } catch (error) {
      console.error('Error updating timeline item:', error);
      alert('Failed to update timeline item. Please try again.');
    }
  };

  const handleTimelineItemStatusUpdate = async (
    eventId: string,
    itemId: string,
    newStatus: 'pending' | 'confirmed' | 'completed'
  ) => {
    try {
      const timeline = eventTimelines[eventId];
      if (!timeline) throw new Error('Timeline not found');

      const updatedTimeline = timeline.map((item) =>
        item.id === itemId ? { ...item, status: newStatus } : item
      );

      setEventTimelines((prev) => ({
        ...prev,
        [eventId]: updatedTimeline,
      }));
      await updateEventTimelineItem(eventId, updatedTimeline);
      await invalidateEvents();
    } catch (error) {
      console.error('Error updating timeline item status:', error);
      alert('Failed to update timeline item status. Please try again.');
    }
  };

  const handleEventDelete = async () => {
    if (!selectedEvent) return;

    if (!currentUser) {
      alert('Please sign in with Google to delete events.');
      return;
    }

    if (!confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }

    try {
      const profileType = isTeamMode ? 'team' : 'individual';
      await deleteEvent(selectedEvent.id, profileType);

      setEvents((prevEvents) => prevEvents.filter((event) => event.id !== selectedEvent.id));
      setEventTimelines((prevTimelines) => {
        const updatedTimelines = { ...prevTimelines };
        delete updatedTimelines[selectedEvent.id];
        return updatedTimelines;
      });
      await invalidateEvents();
      closeEventInfoModal();
    } catch (error: any) {
      console.error('Error deleting event:', error);
      alert(`Failed to delete event: ${error.message || 'Please try again.'}`);
    }
  };

  const handleTimelineItemDelete = async () => {
    if (!selectedTimelineItem || !selectedTimelineEventId) return;

    if (!confirm('Are you sure you want to delete this timeline task? This action cannot be undone.')) {
      return;
    }

    try {
      const currentTimeline = eventTimelines[selectedTimelineEventId] || [];
      const updatedTimeline = currentTimeline.filter((item) => item.id !== selectedTimelineItem.id);

      await updateEventTimelineItem(selectedTimelineEventId, updatedTimeline);
      setEventTimelines((prev) => ({
        ...prev,
        [selectedTimelineEventId]: updatedTimeline,
      }));
      await invalidateEvents();
      closeTimelineItemModal();
    } catch (error) {
      console.error('Error deleting timeline item:', error);
      alert('Failed to delete timeline task. Please try again.');
    }
  };















  const formatGanttDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const abbreviateTitle = (title: string) => {
    // Common abbreviations for event planning tasks
    const abbreviations: { [key: string]: string } = {
      'Design and Print Flyers': 'Flyers',
      'MPD237 Meet The Coaches': 'MPD237',
      'Create Social Media Posts': 'Social Posts',
      'Send Email Invitations': 'Email Invites',
      'Book Venue': 'Venue',
      'Order Catering': 'Catering',
      'Set Up Equipment': 'Equipment',
      'Create Event Schedule': 'Schedule',
      'Send Reminder Emails': 'Reminders',
      'Prepare Presentation Materials': 'Materials',
      'Coordinate with Vendors': 'Vendors',
      'Finalize Guest List': 'Guest List',
      'Create Event Banners': 'Banners',
      'Set Up Registration System': 'Registration',
      'Prepare Welcome Packets': 'Welcome Packs',
      'Coordinate Parking': 'Parking',
      'Set Up Audio/Visual': 'A/V Setup',
      'Create Event Program': 'Program',
      'Prepare Thank You Notes': 'Thank Yous',
      'Clean Up Venue': 'Cleanup',
    };
    
    return abbreviations[title] || title.length > 20 ? title.substring(0, 20) + '...' : title;
  };



  // Memoized callback functions to prevent child component re-renders
  const handleToggleTimeline = useMemo(() => (eventId: string) => {
    setExpandedTimelines(prev => {
      const newSet = new Set(prev);
      if (newSet.has(eventId)) {
        newSet.delete(eventId);
      } else {
        newSet.add(eventId);
      }
      return newSet;
    });
  }, []);

  const handleToggleEventGroup = useMemo(() => (eventId: string) => {
    setCollapsedEventGroups(prev => {
      const newSet = new Set(prev);
      if (newSet.has(eventId)) {
        newSet.delete(eventId);
      } else {
        newSet.add(eventId);
      }
      return newSet;
    });
  }, []);

  const handleOpenDetailsModal = useMemo(() => (event: EventData) => {
    setSelectedEvent(event);
    setShowEventInfoModal(true);
    setSidebarCollapsed(false); // Expand sidebar when event is clicked
  }, []);

  const handleTimelineItemClick = useMemo(() => (eventId: string, item: TimelineItem) => {
    setSelectedTimelineItem(item);
    setSelectedTimelineEventId(eventId);
    setShowTimelineItemModal(true);
  }, []);

  const handleToggleCollapsed = useMemo(() => () => {
    setSidebarCollapsed(prev => !prev);
  }, []);

  // Events are now loaded from separate data sources based on profile mode
  const filteredEvents = useMemo(() => {
    return events;
  }, [events]);

  // Memoized event timelines to prevent unnecessary re-renders
  const memoizedEventTimelines = useMemo(() => eventTimelines, [eventTimelines]);

  // Memoized function to get events for a specific date
  const getEventsForDate = useMemo(() => {
    return (date: Date) => {
      const dateString = date.toISOString().split('T')[0];
      const eventEvents = filteredEvents.filter(event => event.date === dateString);
      
      // Add confirmed timeline items for this date (only for team mode or user's own events)
      const timelineEvents = Object.values(memoizedEventTimelines).flat().filter(item => 
        item.dueDate === dateString && item.status === 'confirmed'
      ).map(item => ({
        id: `timeline-${item.id}`,
        name: item.title,
        date: item.dueDate,
        time: item.dueTime,
        location: 'Timeline Task',
        status: 'confirmed' as const,
        category: item.category,
        isTimelineItem: true,
      }));
      
      return [...eventEvents, ...timelineEvents];
    };
  }, [filteredEvents, memoizedEventTimelines]);

  // Memoized Gantt data generation
  const generateGanttData = useMemo((): GanttItem[] => {
    const ganttData: GanttItem[] = [];
    
    // Only include timeline items from expanded events (dash doesn't affect Gantt chart)
    filteredEvents.forEach(event => {
      if (expandedTimelines.has(event.id) && memoizedEventTimelines[event.id]) {
        memoizedEventTimelines[event.id]?.forEach(timelineItem => {
          const startDate = new Date(timelineItem.dueDate + ' ' + timelineItem.dueTime);
          const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000); // 2 hour duration default
          
          // Create a unique ID for Gantt items to avoid conflicts
          const uniqueId = `${event.id}-${timelineItem.id}-gantt`;
          
          ganttData.push({
            id: uniqueId,
            eventId: event.id,
            eventName: event.name,
            task: timelineItem.title,
            start: startDate,
            end: endDate,
            category: timelineItem.category,
            status: timelineItem.status === 'confirmed' ? 'completed' : 'pending',
            eventColor: event.color || '#10B981', // Add event color to Gantt items
          });
        });
      }
    });
    
    return ganttData.sort((a, b) => a.start.getTime() - b.start.getTime());
  }, [filteredEvents, expandedTimelines, memoizedEventTimelines]);

  const getWeekNumber = (date: Date) => {
    // Get the first Thursday of the year
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const firstThursday = new Date(firstDayOfYear);
    firstThursday.setDate(firstDayOfYear.getDate() + (4 - firstDayOfYear.getDay() + 7) % 7);
    
    // Get the first day of the week containing the first Thursday
    const firstWeekStart = new Date(firstThursday);
    firstWeekStart.setDate(firstThursday.getDate() - 3);
    
    // Calculate the week number
    const daysDiff = (date.getTime() - firstWeekStart.getTime()) / (1000 * 60 * 60 * 24);
    return Math.floor(daysDiff / 7) + 1;
  };

  const getWeekGridLines = useMemo(() => {
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    const totalDays = endOfMonth.getDate();
    const weeks = [];
    
    for (let day = 1; day <= totalDays; day += 7) {
      const weekStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const weekEnd = new Date(currentDate.getFullYear(), currentDate.getMonth(), Math.min(day + 6, totalDays));
      
      const weekStartPercent = ((weekStart.getTime() - startOfMonth.getTime()) / (endOfMonth.getTime() - startOfMonth.getTime())) * 100;
      const weekEndPercent = ((weekEnd.getTime() - startOfMonth.getTime()) / (endOfMonth.getTime() - startOfMonth.getTime())) * 100;
      
      // Get the actual week number of the year
      const weekNumber = getWeekNumber(weekStart);
      
      weeks.push({
        start: weekStartPercent,
        end: weekEndPercent,
        label: `Week ${weekNumber}`,
      });
    }
    
    return weeks;
  }, [currentDate]);



  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);
  const currentYear = new Date().getFullYear();
  const monthName = currentDate.getFullYear() === currentYear 
    ? currentDate.toLocaleDateString('en-US', { month: 'long' })
    : currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const monthNameShort = currentDate.getFullYear() === currentYear 
    ? currentDate.toLocaleDateString('en-US', { month: 'short' })
    : currentDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="flex">
          <div className="flex-1 pr-[14px] sm:pr-[14px] lg:pr-[14px]">
            <div className="flex items-center justify-between py-2 sm:py-3">
              {/* Left side - Empty (hamburger moved to sidebar) */}
              <div className="flex-shrink-0 pl-[14px] sm:pl-[14px] lg:pl-[14px]">
              </div>
              
              {/* Left - EventFlow title */}
              <div className="flex-1 flex justify-start">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">EventFlow</h1>
              </div>
              
              {/* Right side - User Profile */}
              <div className="flex-shrink-0">
                <UserProfile />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex h-[calc(100vh-68px)] overflow-hidden">
        {/* Sidebar */}
        <div className="flex-shrink-0 h-full">
          <EventSidebar
            events={filteredEvents}
            isLoading={isLoading}
            expandedTimelines={expandedTimelines}
            collapsedEventGroups={collapsedEventGroups}
            eventTimelines={memoizedEventTimelines}
            collapsed={sidebarCollapsed}
            onToggleTimeline={handleToggleTimeline}
            onToggleEventGroup={handleToggleEventGroup}
            onOpenDetailsModal={handleOpenDetailsModal}
            onTimelineItemClick={handleTimelineItemClick}
            onTimelineItemStatusUpdate={handleTimelineItemStatusUpdate}
            onToggleCollapsed={handleToggleCollapsed}
            isTeamMode={isTeamMode}
          />
        </div>

        {/* Calendar/Timeline - Main Content */}
        <div className="flex-1 overflow-hidden relative transition-all duration-300 ease-in-out">
          <div className="bg-white shadow-sm h-full w-full">
            
            {/* Floating Action Button (FAB) */}
            <div className="fixed bottom-6 right-6 z-40">
              <Link
                href="/event-setup"
                className={`flex items-center justify-center w-14 h-14 text-white rounded-full shadow-lg transition-all duration-200 hover:scale-110 ${
                  isTeamMode 
                    ? 'bg-primary-600 hover:bg-primary-700' 
                    : 'bg-[#F59E0B] hover:bg-[#D97706]'
                }`}
                title="Create Event"
              >
                <Plus className="h-6 w-6" />
              </Link>
            </div>
            <div className="pr-4 sm:pr-6 lg:pr-8 py-[9px] border-b pl-4 sm:pl-6 lg:pl-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    
                  {/* Month Navigation */}
                  {viewMode === 'calendar' && (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => navigateMonth('prev')}
                        className="p-1 sm:p-2 hover:bg-gray-100 rounded-lg"
                      >
                        <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                      </button>
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                        <span className="sm:hidden">{monthNameShort}</span>
                        <span className="hidden sm:inline">{monthName}</span>
                      </h3>
                      <button
                        onClick={() => navigateMonth('next')}
                        className="p-1 sm:p-2 hover:bg-gray-100 rounded-lg"
                      >
                        <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                      </button>
                    </div>
                  )}
                  {viewMode === 'gantt' && (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => navigateMonth('prev')}
                        className="p-1 sm:p-2 hover:bg-gray-100 rounded-lg"
                      >
                        <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                      </button>
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                        <span className="sm:hidden">{monthNameShort}</span>
                        <span className="hidden sm:inline">{monthName}</span>
                      </h3>
                      <button
                        onClick={() => navigateMonth('next')}
                        className="p-1 sm:p-2 hover:bg-gray-100 rounded-lg"
                      >
                        <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                      </button>
                    </div>
                  )}
                </div>
                  
                <div className="flex items-center space-x-4">
                  {/* View Toggle */}
                  <div className="flex bg-gray-100 rounded-lg p-1">
                    <button
                      onClick={() => setViewMode('calendar')}
                      className={`flex items-center space-x-2 px-2 sm:px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                        viewMode === 'calendar'
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <Calendar className="h-4 w-4" />
                      <span className="hidden lg:inline">Calendar</span>
                    </button>
                    <button
                      onClick={() => setViewMode('gantt')}
                      className={`flex items-center space-x-2 px-2 sm:px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                        viewMode === 'gantt'
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <BarChart3 className="h-4 w-4" />
                      <span className="hidden lg:inline">Timeline</span>
                    </button>
                  </div>
                    

                </div>
              </div>
            </div>

            {/* Calendar Grid */}
            {viewMode === 'calendar' && (
              <div className="px-4 sm:px-6 lg:px-8 py-6">
                {/* Day Headers */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Days */}
                <div className="grid grid-cols-7 gap-1 md:gap-2">
                  {/* Empty cells for days before month starts */}
                  {Array.from({ length: startingDayOfWeek }, (_, i) => (
                    <div key={`empty-${i}`} className="h-32 bg-gray-50 rounded-lg"></div>
                  ))}

                  {/* Days of the month */}
                  {Array.from({ length: daysInMonth }, (_, i) => {
                    const dayNumber = i + 1;
                    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), dayNumber);
                    const dayEvents = getEventsForDate(date);
                    const isCurrentDay = isToday(date);

                    return (
                      <div
                        key={`${currentDate.getFullYear()}-${currentDate.getMonth()}-${dayNumber}`}
                        className={`h-32 border rounded-lg p-1 md:p-2 ${
                          isCurrentDay ? 'bg-primary-50 border-primary-200' : 'bg-white hover:bg-gray-50'
                        }`}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.currentTarget.style.backgroundColor = '#f3f4f6'; // Light gray background when dragging over
                        }}
                        onDragLeave={(e) => {
                          e.currentTarget.style.backgroundColor = isCurrentDay ? '#eff6ff' : '#ffffff'; // Reset background
                        }}
                        onDrop={async (e) => {
                          e.preventDefault();
                          // Reset background color
                          e.currentTarget.style.backgroundColor = isCurrentDay ? '#eff6ff' : '#ffffff';
                              
                          try {
                            const jsonData = e.dataTransfer.getData('application/json');
                            // Drop data received
                                
                            if (!jsonData) {
                              // No drag data found
                              return;
                            }
                                
                            const data = JSON.parse(jsonData);
                            // Parsed drag data
                                
                            const { eventId, eventType, timelineItemId } = data;
                            const targetDate = date.toISOString().split('T')[0];
                            // Processing date change
                               
                            if (eventType === 'timeline') {
                              // Handle timeline item drag
                              const timeline = eventTimelines[eventId];
                              if (!timeline) {
                                // Timeline not found for event
                                return;
                              }
                                  
                              const updatedTimeline = timeline.map(t => 
                                t.id === timelineItemId ? { ...t, dueDate: targetDate || '' } : t
                              );
                                
                              // Update local state
                              setEventTimelines((prev) => ({
                                ...prev,
                                [eventId]: updatedTimeline,
                              }));

                              await updateEventTimelineItem(eventId, updatedTimeline);
                              await invalidateEvents();
                            } else {
                              const event = events.find((e) => e.id === eventId);
                              if (!event) {
                                return;
                              }

                              const updatedEvent = { ...event, date: targetDate };
                              await updateEvent(eventId, updatedEvent);

                              setEvents((prevEvents) =>
                                prevEvents.map((e) =>
                                  e.id === eventId
                                    ? ({ ...updatedEvent, profileType: e.profileType } as MultiProfileEventData)
                                    : e
                                )
                              );
                              await invalidateEvents();
                            }
                          } catch (error) {
                            console.error('Error dropping event:', error);
                          }
                        }}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className={`text-sm font-medium ${
                            isCurrentDay ? 'text-primary-600' : 'text-gray-900'
                          }`}>
                            {dayNumber}
                          </span>
                          {isCurrentDay && (
                            <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
                          )}
                        </div>
                          
                        {/* Events for this day */}
                        <div className="space-y-1 text-left">
                          {dayEvents.slice(0, 3).map((event, _index) => (
                            <div
                              key={event.id}
                              className={'text-xs p-1 rounded cursor-move text-left hover:opacity-80'}
                              style={{
                                backgroundColor: (event as CalendarEvent).isTimelineItem
                                  ? (() => {
                                    // For timeline items, find the parent event color
                                    const parentEvent = events.find(e => {
                                      const timeline = eventTimelines[e.id];
                                      return timeline && timeline.some(t => t.dueDate === event.date && t.title === event.name);
                                    });
                                    return parentEvent?.color || '#10B981';
                                  })()
                                  : ((event as EventData).color || '#10B981'),
                                color: '#FFFFFF',
                              }}
                              draggable
                              onDragStart={(e) => {
                                if ((event as CalendarEvent).isTimelineItem) {
                                  // For timeline items, we need to find the parent event
                                  const parentEvent = events.find(e => {
                                    const timeline = eventTimelines[e.id];
                                    return timeline && timeline.some(t => t.dueDate === event.date && t.title === event.name);
                                  });
                                    
                                  if (parentEvent) {
                                    const timeline = eventTimelines[parentEvent.id];
                                    const timelineItem = timeline?.find(t => t.dueDate === event.date && t.title === event.name);
                                      
                                    const dragData = { 
                                      eventId: parentEvent.id,
                                      timelineItemId: timelineItem?.id,
                                      eventType: 'timeline',
                                      originalDate: event.date,
                                      eventName: event.name,
                                    };
                                    // Timeline drag started
                                    e.dataTransfer.setData('application/json', JSON.stringify(dragData));
                                    e.dataTransfer.effectAllowed = 'move';
                                  }
                                } else {
                                  // For regular events
                                  const dragData = { 
                                    eventId: event.id, 
                                    eventType: 'event',
                                    originalDate: event.date,
                                    eventName: event.name,
                                  };
                                  // Event drag started
                                  e.dataTransfer.setData('application/json', JSON.stringify(dragData));
                                  e.dataTransfer.effectAllowed = 'move';
                                }
                              }}
                              onClick={() => {
                                if ((event as CalendarEvent).isTimelineItem) {
                                  // For timeline items, find the parent event and timeline item
                                  const parentEvent = events.find(e => {
                                    const timeline = eventTimelines[e.id];
                                    return timeline && timeline.some(t => t.dueDate === event.date && t.title === event.name);
                                  });
                                  if (parentEvent) {
                                    const timeline = eventTimelines[parentEvent.id];
                                    const timelineItem = timeline?.find(t => t.dueDate === event.date && t.title === event.name);
                                    if (timelineItem) {
                                      openTimelineItemModal(timelineItem, parentEvent.id);
                                    }
                                  }
                                } else {
                                  // For regular events, open the event info modal
                                  const actualEvent = events.find(e => e.id === event.id);
                                  if (actualEvent) {
                                    openEventInfoModal(actualEvent);
                                  }
                                }
                              }}

                            >
                              <div className="font-medium truncate">
                                {event.name}
                              </div>
                              <div className="text-gray-700">
                                {event.time}
                              </div>
                            </div>
                          ))}
                          {dayEvents.length > 3 && (
                            <div className="text-xs text-gray-500 text-left">
                                +{dayEvents.length - 3} more
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Gantt Timeline */}
            {viewMode === 'gantt' && (
              <div className="px-4 sm:px-6 lg:px-8 py-6 overflow-y-auto h-full">
                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading timeline...</p>
                  </div>
                ) : events.length === 0 ? (
                  <div className="text-center py-8">
                    <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-gray-900 mb-2">No events yet</h4>
                    <p className="text-gray-600 mb-4">Create your first event to see the timeline</p>
                    <Link href="/event-setup" className="btn-primary">
                      <Plus className="h-4 w-4 mr-2" />
                        Create Event
                    </Link>
                  </div>
                ) : generateGanttData.length === 0 ? (
                  <div className="text-center py-8">
                    <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-gray-900 mb-2">No timeline items to display</h4>
                    <p className="text-gray-600 mb-4">Expand events in the sidebar to see their timeline items</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Gantt Chart Header */}
                    <div className="mb-6">
                    </div>
                      

                      
                    {/* Gantt Chart */}
                    <div className="bg-white border rounded-lg overflow-hidden">
                      {/* Time Axis */}
                      <div className="border-b bg-gray-50 p-3">
                        <div className="flex justify-between text-xs text-gray-600 mb-2">
                          <span>Timeline</span>
                          <span>{formatGanttDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1))} - {formatGanttDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0))}</span>
                        </div>
                        {/* Week Labels */}
                        <div className="flex relative">
                          {getWeekGridLines.map((week, index) => (
                            <div
                              key={index}
                              className="absolute text-xs text-gray-500 font-medium"
                              style={{ 
                                left: `${week.start}%`,
                                transform: 'translateX(-50%)',
                              }}
                            >
                              {week.label}
                            </div>
                          ))}
                        </div>
                      </div>
                        
                      {/* Gantt Bars */}
                      <div className="p-4 space-y-3">
                        {generateGanttData.map((item) => (
                          <motion.div
                            key={item.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center space-x-4"
                          >
                            {/* Task Info */}
                            <div className="w-48 flex-shrink-0">
                              <div className="flex items-center space-x-2">
                                <div 
                                  className="w-3 h-3 rounded-full"
                                  style={{ backgroundColor: item.eventColor }}
                                ></div>
                                <div>
                                  <p className="text-sm font-medium text-gray-900 truncate" title={item.task}>{abbreviateTitle(item.task)}</p>
                                  <p className="text-xs text-gray-500">{item.eventName}</p>
                                </div>
                              </div>
                            </div>
                              
                            {/* Timeline Bar */}
                            <div className="flex-1 relative">
                              <div className="relative h-8 bg-gray-100 rounded-lg overflow-hidden">
                                {/* Week Grid Lines */}
                                {getWeekGridLines.map((week, index) => (
                                  <div
                                    key={index}
                                    className="absolute top-0 bottom-0 border-l border-gray-300"
                                    style={{ left: `${week.start}%` }}
                                  />
                                ))}
                                  
                                {/* Today Indicator */}
                                {(() => {
                                  const today = new Date();
                                  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
                                  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
                                    
                                  // Only show if today is within the current month view
                                  if (today >= startOfMonth && today <= endOfMonth) {
                                    const todayPercent = ((today.getTime() - startOfMonth.getTime()) / (endOfMonth.getTime() - startOfMonth.getTime())) * 100;
                                    return (
                                      <div
                                        className="absolute top-0 bottom-0 w-0.5 bg-orange-500 z-20"
                                        style={{ left: `${todayPercent}%` }}
                                      />
                                    );
                                  }
                                  return null;
                                })()}
                                  
                                <div
                                  className="absolute top-1 left-1 right-1 h-6 rounded transition-all duration-300 hover:opacity-80 cursor-pointer z-10"
                                  style={{
                                    backgroundColor: item.eventColor,
                                    left: `${Math.max(0, ((item.start.getTime() - new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getTime()) / (new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getTime() - new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getTime())) * 100)}%`,
                                    width: `${Math.max(5, ((item.end.getTime() - item.start.getTime()) / (new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getTime() - new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getTime())) * 100)}%`,
                                  }}
                                  onClick={() => {
                                    const event = events.find(e => e.id === item.eventId);
                                    if (event) {
                                      openEventInfoModal(event);
                                    }
                                  }}
                                  title={`${item.task} - ${formatGanttDate(item.start)} to ${formatGanttDate(item.end)}`}
                                >
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-xs font-medium text-white drop-shadow-sm px-2 truncate">
                                      {abbreviateTitle(item.task)}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                {formatGanttDate(item.start)} - {formatGanttDate(item.end)}
                              </div>
                            </div>
                              
                            {/* Status - Only show if not completed */}
                            {item.status !== 'completed' && (
                              <div className="w-20 flex-shrink-0">
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                    Pending
                                </span>
                              </div>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>




      <EventInfoModal
        event={selectedEvent}
        isOpen={showEventInfoModal}
        coaches={coaches}
        teamMembers={teamMembers}
        onChange={setSelectedEvent}
        onSave={handleSelectedEventUpdate}
        onDelete={handleEventDelete}
        onClose={closeEventInfoModal}
      />

      <TimelineItemModal
        item={selectedTimelineItem}
        eventId={selectedTimelineEventId}
        isOpen={showTimelineItemModal}
        coaches={coaches}
        teamMembers={teamMembers}
        onChange={setSelectedTimelineItem}
        onSave={handleTimelineItemUpdate}
        onDelete={handleTimelineItemDelete}
        onClose={closeTimelineItemModal}
      />
    </div>
  );
}