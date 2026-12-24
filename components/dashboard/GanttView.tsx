'use client';

import {
  BarChart3,
  ChevronDown,
  ChevronRight,
  Plus,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';

import { MultiProfileEventData } from '@/lib/firebase-multi-profile';
import { EventData, TimelineItem } from '@/lib/types';

interface GanttViewProps {
  currentDate: Date;
  todayTrigger?: number;
  events: MultiProfileEventData[];
  eventTimelines: Record<string, TimelineItem[]>;
  expandedTimelines: Set<string>;
  isLoading: boolean;
  onOpenEvent: (event: EventData) => void;
  onOpenTimelineItem: (eventId: string, item: TimelineItem) => void;
}

const DAY_WIDTH = 26; // px per day across a continuous 3-month scrollable strip
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function parseLocalDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    const fallback = new Date(dateStr);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }
  return new Date(parts[0]!, parts[1]! - 1, parts[2]!);
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function GanttView({
  currentDate,
  todayTrigger = 0,
  events,
  eventTimelines,
  expandedTimelines,
  isLoading,
  onOpenEvent,
  onOpenTimelineItem,
}: GanttViewProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const lastTodayTriggerRef = useRef(todayTrigger);
  const [viewMode, setViewMode] = useState<'overview' | 'expanded' | 'selected'>('expanded');
  const [showArchived, setShowArchived] = useState(false);
  const [density, setDensity] = useState<'compact' | 'comfortable'>('compact');
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());

  const archivedCount = useMemo(
    () => events.filter((e) => e.status === 'archived').length,
    [events]
  );

  // Build a continuous 3-month window centered on currentDate: [prevMonth, currentMonth, nextMonth]
  const { windowStart, windowEnd, totalDays, months, weekTicks } = useMemo(() => {
    const y = currentDate.getFullYear();
    const m = currentDate.getMonth();
    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m + 2, 0); // last day of next month
    const days = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY) + 1;

    const monthSegments: Array<{ label: string; startDay: number; dayCount: number }> = [];
    for (let offset = -1; offset <= 1; offset++) {
      const mStart = new Date(y, m + offset, 1);
      const mEnd = new Date(y, m + offset + 1, 0);
      const startDay = Math.round((mStart.getTime() - start.getTime()) / MS_PER_DAY);
      const dayCount = mEnd.getDate();
      monthSegments.push({
        label: mStart.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        startDay,
        dayCount,
      });
    }

    const ticks: Array<{ dayOffset: number; label: string }> = [];
    const cursor = new Date(start);
    // Align to first Monday (or day 1) and step every 7 days
    while (cursor <= end) {
      const offset = Math.round((cursor.getTime() - start.getTime()) / MS_PER_DAY);
      ticks.push({ dayOffset: offset, label: formatShortDate(cursor) });
      cursor.setDate(cursor.getDate() + 7);
    }

    return {
      windowStart: start,
      windowEnd: end,
      totalDays: days,
      months: monthSegments,
      weekTicks: ticks,
    };
  }, [currentDate]);

  const timelineWidth = totalDays * DAY_WIDTH;

  const dayOffsetFor = (date: Date): number =>
    (date.getTime() - windowStart.getTime()) / MS_PER_DAY;

  // Scroll smoothly to today when Today button is clicked, or to the active month when currentDate changes
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    if (todayTrigger !== lastTodayTriggerRef.current) {
      lastTodayTriggerRef.current = todayTrigger;
      const offset = dayOffsetFor(new Date());
      const targetLeft = Math.max(0, offset * DAY_WIDTH - 140);
      el.scrollTo({ left: targetLeft, behavior: 'smooth' });
      return;
    }
    const currentMonthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const offsetDays = Math.max(0, dayOffsetFor(currentMonthStart) - 2);
    el.scrollTo({ left: offsetDays * DAY_WIDTH, behavior: 'smooth' });
  }, [currentDate, windowStart, todayTrigger]);

  // Exclude archived events by default unless showArchived is toggled on
  const activeOrAllEvents = useMemo(
    () => (showArchived ? events : events.filter((e) => e.status !== 'archived')),
    [events, showArchived]
  );

  // Filter events: All active events (overview/expanded) or Sidebar-Selected Only
  const visibleEvents = useMemo(() => {
    const list =
      viewMode === 'selected' && expandedTimelines.size > 0
        ? activeOrAllEvents.filter((e) => expandedTimelines.has(e.id))
        : activeOrAllEvents;

    return [...list].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
  }, [activeOrAllEvents, viewMode, expandedTimelines]);

  const toggleCollapse = (eventId: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(eventId)) next.delete(eventId);
      else next.add(eventId);
      return next;
    });
  };

  const selectViewMode = (mode: 'overview' | 'expanded' | 'selected') => {
    setViewMode(mode);
    if (mode === 'overview') {
      setCollapsedIds(new Set(activeOrAllEvents.map((e) => e.id)));
    } else {
      setCollapsedIds(new Set());
    }
  };

  const today = new Date();
  const todayOffset = dayOffsetFor(today);
  const showTodayLine = todayOffset >= 0 && todayOffset <= totalDays;

  if (isLoading) {
    return (
      <div className="px-6 py-12 text-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600 mx-auto mb-3"></div>
        <p className="text-sm text-gray-600">Loading timeline...</p>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="px-6 py-12 text-center">
        <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-3" />
        <h4 className="text-lg font-medium text-gray-900 mb-1">No events yet</h4>
        <p className="text-sm text-gray-600 mb-4">Create your first event to see the timeline</p>
        <Link href="/event-setup" className="btn-primary inline-flex items-center">
          <Plus className="h-4 w-4 mr-2" />
          Create Event
        </Link>
      </div>
    );
  }

  const rowHeightClass = density === 'compact' ? 'h-6' : 'h-8';
  const barHeightClass = density === 'compact' ? 'h-4 top-1' : 'h-6 top-1';

  return (
    <div className="px-4 sm:px-6 py-3 flex flex-col h-full">
      {/* Compact Gantt Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Unified 3-Way View Pill */}
          <div className="inline-flex rounded-md border border-gray-200 bg-gray-50 p-0.5">
            <button
              type="button"
              onClick={() => selectViewMode('overview')}
              className={`px-2.5 py-1 rounded font-medium transition-colors ${
                viewMode === 'overview'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="Show all events collapsed into 1-line summary bars"
            >
              Overview ({activeOrAllEvents.length})
            </button>
            <button
              type="button"
              onClick={() => selectViewMode('expanded')}
              className={`px-2.5 py-1 rounded font-medium transition-colors ${
                viewMode === 'expanded'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="Show all events expanded with all milestone rows"
            >
              Expanded ({activeOrAllEvents.length})
            </button>
            <button
              type="button"
              onClick={() => selectViewMode('selected')}
              className={`px-2.5 py-1 rounded font-medium transition-colors ${
                viewMode === 'selected'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="Show only events selected/expanded in the left sidebar"
            >
              Selected ({expandedTimelines.size})
            </button>
          </div>

          {archivedCount > 0 && (
            <button
              type="button"
              onClick={() => setShowArchived((v) => !v)}
              className={`px-2.5 py-1 rounded border font-medium transition-colors ${
                showArchived
                  ? 'bg-gray-800 text-white border-gray-800'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              }`}
            >
              {showArchived ? `Hide Archived (${archivedCount})` : `Show Archived (${archivedCount})`}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden md:inline text-gray-400">
            Scroll horizontally across {months[0]?.label.split(' ')[0]} –{' '}
            {months[2]?.label.split(' ')[0]}
          </span>
          <div className="inline-flex rounded-md border border-gray-200 bg-gray-50 p-0.5">
            <button
              type="button"
              onClick={() => setDensity('compact')}
              className={`px-2 py-1 rounded font-medium transition-colors ${
                density === 'compact'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Compact
            </button>
            <button
              type="button"
              onClick={() => setDensity('comfortable')}
              className={`px-2 py-1 rounded font-medium transition-colors ${
                density === 'comfortable'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Comfy
            </button>
          </div>
        </div>
      </div>

      {/* Horizontally Scrollable Gantt Container */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-x-auto overflow-y-auto bg-white border border-gray-200 rounded-lg relative"
      >
        <div style={{ width: `${timelineWidth + 224}px`, minWidth: '100%' }}>
          {/* Sticky Top Axis (Months + Week Ticks) */}
          <div className="sticky top-0 z-30 flex bg-gray-50 border-b border-gray-200">
            <div className="w-56 flex-shrink-0 sticky left-0 z-40 bg-gray-50 border-r border-gray-200 px-3 py-2 flex items-end">
              <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                Events &amp; Milestones
              </span>
            </div>

            <div className="relative" style={{ width: `${timelineWidth}px` }}>
              {/* Month Band Row */}
              <div className="relative h-6 border-b border-gray-200">
                {months.map((mSeg) => (
                  <div
                    key={mSeg.label}
                    className="absolute top-0 bottom-0 border-r border-gray-300 px-2 flex items-center text-xs font-semibold text-gray-700"
                    style={{
                      left: `${mSeg.startDay * DAY_WIDTH}px`,
                      width: `${mSeg.dayCount * DAY_WIDTH}px`,
                    }}
                  >
                    {mSeg.label}
                  </div>
                ))}
              </div>

              {/* Week Ticks Row */}
              <div className="relative h-6">
                {weekTicks.map((tick) => (
                  <div
                    key={tick.dayOffset}
                    className="absolute top-0 bottom-0 border-l border-gray-200 pl-1 flex items-center text-[11px] text-gray-500 whitespace-nowrap"
                    style={{ left: `${tick.dayOffset * DAY_WIDTH}px` }}
                  >
                    {tick.label}
                  </div>
                ))}

                {showTodayLine && (
                  <div
                    className="absolute top-0 bottom-0 flex items-center z-20 pointer-events-none"
                    style={{ left: `${todayOffset * DAY_WIDTH}px` }}
                  >
                    <span className="-ml-4 px-1.5 py-0.5 text-[10px] font-bold bg-orange-500 text-white rounded shadow-sm">
                      Today
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Event Swimlanes */}
          <div className="divide-y divide-gray-200">
            {visibleEvents.map((event) => {
              const color = event.color || '#10B981';
              const items = eventTimelines[event.id] || [];
              const completedCount = items.filter(
                (i) => i.status === 'completed' || i.status === 'confirmed'
              ).length;
              const isCollapsed = collapsedIds.has(event.id);
              const eventDateObj = parseLocalDate(event.date);

              // Compute event summary span (earliest task -> event date)
              const taskDates = items
                .map((i) => parseLocalDate(i.dueDate))
                .filter((d): d is Date => d !== null);
              if (eventDateObj) taskDates.push(eventDateObj);

              const minDate =
                taskDates.length > 0
                  ? new Date(Math.min(...taskDates.map((d) => d.getTime())))
                  : null;
              const maxDate =
                taskDates.length > 0
                  ? new Date(Math.max(...taskDates.map((d) => d.getTime())))
                  : null;

              const spanLeft = minDate ? Math.max(0, dayOffsetFor(minDate) * DAY_WIDTH) : 0;
              const spanRight = maxDate
                ? Math.min(timelineWidth, (dayOffsetFor(maxDate) + 1) * DAY_WIDTH)
                : 0;
              const spanWidth = Math.max(0, spanRight - spanLeft);
              const eventDayLeft = eventDateObj ? dayOffsetFor(eventDateObj) * DAY_WIDTH : null;

              return (
                <div key={event.id}>
                  {/* Event Group Header Row */}
                  <div className="flex bg-gray-50/90 hover:bg-gray-100/80 border-b border-gray-100 h-7">
                    <div className="w-56 flex-shrink-0 sticky left-0 z-20 bg-gray-50/95 border-r border-gray-200 px-2 flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => toggleCollapse(event.id)}
                          className="p-0.5 text-gray-500 hover:text-gray-800 flex-shrink-0"
                          title={isCollapsed ? 'Expand event tasks' : 'Collapse event tasks'}
                        >
                          {isCollapsed ? (
                            <ChevronRight className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: color }}
                        />
                        <button
                          type="button"
                          onClick={() => onOpenEvent(event)}
                          className="text-xs font-semibold text-gray-900 hover:text-primary-600 truncate text-left"
                          title={`${event.name} (${event.date || 'Date TBD'}) — Click to edit event`}
                        >
                          {event.name}
                        </button>
                      </div>
                      <span className="text-[10px] font-medium text-gray-500 flex-shrink-0">
                        {completedCount}/{items.length}
                      </span>
                    </div>

                    {/* Event Span Track */}
                    <div className="relative flex-1" style={{ width: `${timelineWidth}px` }}>
                      {/* Week Gridlines */}
                      {weekTicks.map((tick) => (
                        <div
                          key={tick.dayOffset}
                          className="absolute top-0 bottom-0 border-l border-gray-200/70 pointer-events-none"
                          style={{ left: `${tick.dayOffset * DAY_WIDTH}px` }}
                        />
                      ))}

                      {/* Today Line */}
                      {showTodayLine && (
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-orange-500/80 z-20 pointer-events-none"
                          style={{ left: `${todayOffset * DAY_WIDTH}px` }}
                        />
                      )}

                      {/* Event Prep-to-Day Span Bar */}
                      {spanWidth > 0 && (
                        <div
                          onClick={() => onOpenEvent(event)}
                          className="absolute top-1.5 h-4 rounded-full cursor-pointer opacity-30 hover:opacity-50 transition-opacity"
                          style={{
                            left: `${spanLeft}px`,
                            width: `${spanWidth}px`,
                            backgroundColor: color,
                          }}
                          title={`${event.name}: ${minDate ? formatShortDate(minDate) : ''} – ${
                            maxDate ? formatShortDate(maxDate) : ''
                          }`}
                        />
                      )}

                      {/* Event Day Marker */}
                      {eventDayLeft !== null &&
                        eventDayLeft >= -DAY_WIDTH &&
                        eventDayLeft <= timelineWidth && (
                          <button
                            type="button"
                            onClick={() => onOpenEvent(event)}
                            className="absolute top-1 h-5 px-1.5 rounded text-[10px] font-bold text-white shadow-sm z-10 whitespace-nowrap hover:brightness-110"
                            style={{
                              left: `${eventDayLeft}px`,
                              backgroundColor: color,
                            }}
                            title={`Event Day: ${event.name} (${event.date})`}
                          >
                            ★ {eventDateObj ? formatShortDate(eventDateObj) : event.date}
                          </button>
                        )}
                    </div>
                  </div>

                  {/* Compact Task Rows */}
                  {!isCollapsed &&
                    items.map((item) => {
                      const dueDateObj = parseLocalDate(item.dueDate);
                      const barLeft = dueDateObj ? dayOffsetFor(dueDateObj) * DAY_WIDTH : null;
                      const isDone = item.status === 'completed' || item.status === 'confirmed';

                      return (
                        <div
                          key={item.id}
                          className={`flex hover:bg-blue-50/30 border-b border-gray-100/80 ${rowHeightClass}`}
                        >
                          {/* Sticky Left Task Label */}
                          <div className="w-56 flex-shrink-0 sticky left-0 z-20 bg-white border-r border-gray-200 pl-7 pr-2 flex items-center justify-between gap-1">
                            <button
                              type="button"
                              onClick={() => onOpenTimelineItem(event.id, item)}
                              className={`text-xs truncate text-left hover:text-primary-600 ${
                                isDone ? 'line-through text-gray-400' : 'text-gray-700'
                              }`}
                              title={`${item.title} — Due ${item.dueDate || 'TBD'} (${item.status})`}
                            >
                              {item.title}
                            </button>
                            <span className="text-[10px] text-gray-400 flex-shrink-0">
                              {dueDateObj ? formatShortDate(dueDateObj) : ''}
                            </span>
                          </div>

                          {/* Task Bar Track */}
                          <div className="relative flex-1" style={{ width: `${timelineWidth}px` }}>
                            {weekTicks.map((tick) => (
                              <div
                                key={tick.dayOffset}
                                className="absolute top-0 bottom-0 border-l border-gray-100 pointer-events-none"
                                style={{ left: `${tick.dayOffset * DAY_WIDTH}px` }}
                              />
                            ))}

                            {showTodayLine && (
                              <div
                                className="absolute top-0 bottom-0 w-0.5 bg-orange-500/80 z-20 pointer-events-none"
                                style={{ left: `${todayOffset * DAY_WIDTH}px` }}
                              />
                            )}

                            {barLeft !== null &&
                              barLeft >= -160 &&
                              barLeft <= timelineWidth && (
                                <button
                                  type="button"
                                  onClick={() => onOpenTimelineItem(event.id, item)}
                                  className={`absolute ${barHeightClass} rounded px-1.5 flex items-center text-[11px] font-medium text-white shadow-sm z-10 whitespace-nowrap hover:brightness-110 transition-all`}
                                  style={{
                                    left: `${Math.max(0, barLeft)}px`,
                                    minWidth: `${DAY_WIDTH * 2}px`,
                                    backgroundColor: isDone ? '#9CA3AF' : color,
                                  }}
                                  title={`${item.title} • Due ${item.dueDate} • Status: ${item.status}`}
                                >
                                  <span className="truncate max-w-[140px]">
                                    {isDone ? '✓ ' : ''}
                                    {item.title}
                                  </span>
                                </button>
                              )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
