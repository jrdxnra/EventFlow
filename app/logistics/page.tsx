'use client';

import {
  AlertCircle,
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Calendar,
  Check,
  ClipboardList,
  Clock,
  ExternalLink,
  Layers,
  Link2,
  Mail,
  Package,
  Plus,
  Save,
  Trash2,
  User,
  UserCheck,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import ModalButton from '@/components/ModalButton';
import PlanningChecklistTab from '@/components/hub/PlanningChecklistTab';
import RoleBriefingsTab from '@/components/hub/RoleBriefingsTab';
import SubEventsTab from '@/components/hub/SubEventsTab';
import ActivitiesTab from '@/components/logistics/ActivitiesTab';
import CoachBriefModal from '@/components/logistics/CoachBriefModal';
import CompletionModal from '@/components/logistics/CompletionModal';
import ContactsTab from '@/components/logistics/ContactsTab';
import EquipmentTab from '@/components/logistics/EquipmentTab';
import ScheduleTab from '@/components/logistics/ScheduleTab';
import TeamTab from '@/components/logistics/TeamTab';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/contexts/NotificationContext';
import {
  useCoachesQuery,
  useEventLogisticsQuery,
  useEventQuery,
  useInvalidateEventFlowQueries,
} from '@/hooks/useFirestoreQueries';
import {
  createChecklistFromTemplate,
  EventQuickLink,
  PlanningChecklistItem,
} from '@/lib/checklist-utils';
import { ANCHOR_EVENTS } from '@/lib/event-constants';
import { saveEventLogistics } from '@/lib/firebase-coaches';
import { updateEvent } from '@/lib/firebase-events';
import {
  createDefaultActivities,
  createDefaultEquipmentChecklist,
  createDefaultSchedule,
  createDefaultTeam,
  DayOfSchedule,
  EquipmentItem,
  EventActivity,
  generateCoachBriefEmail,
  KeyContact,
  loadSampleEvent,
  LogisticsContact,
  LogisticsTeamMember,
  printEventSchedule,
} from '@/lib/logistics-utils';
import { createDefaultFdobSubEvents, SubEvent } from '@/lib/subevents-utils';

type HubTab =
  | 'checklist'
  | 'subevents'
  | 'briefings'
  | 'team'
  | 'activities'
  | 'schedule'
  | 'equipment'
  | 'contacts';

export default function EventHubPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [eventId, setEventId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<HubTab>('checklist');

  const [planningChecklist, setPlanningChecklist] = useState<PlanningChecklistItem[]>([]);
  const [subEvents, setSubEvents] = useState<SubEvent[]>([]);
  const [quickLinks, setQuickLinks] = useState<EventQuickLink[]>([]);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkValue, setNewLinkValue] = useState('');
  const [showAddLink, setShowAddLink] = useState(false);

  const [teamMembers, setTeamMembers] = useState<LogisticsTeamMember[]>([]);
  const [activities, setActivities] = useState<EventActivity[]>([]);
  const [dayOfSchedule, setDayOfSchedule] = useState<DayOfSchedule[]>([]);
  const [equipmentChecklist, setEquipmentChecklist] = useState<EquipmentItem[]>([]);
  const [contacts, setContacts] = useState<LogisticsContact[]>([]);
  const [venueContact, setVenueContact] = useState<KeyContact>({
    name: 'Venue Contact',
    email: '',
    phone: '',
    notes: 'Contact venue directly',
  });
  const [emergencyContact, setEmergencyContact] = useState<KeyContact>({
    name: 'Emergency Contact',
    email: '',
    phone: '911',
    notes: 'Call 911 if needed',
  });

  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [showCoachBriefModal, setShowCoachBriefModal] = useState(false);

  const hydratedForEventRef = useRef<string | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    setEventId(urlParams.get('eventId'));
    const tabParam = urlParams.get('tab') as HubTab | null;
    if (
      tabParam &&
      [
        'checklist',
        'subevents',
        'briefings',
        'team',
        'activities',
        'schedule',
        'equipment',
        'contacts',
      ].includes(tabParam)
    ) {
      setActiveTab(tabParam);
    }
  }, []);

  const { data: fetchedEvent, isLoading: eventLoading } = useEventQuery(eventId);
  const { data: fetchedLogistics, isLoading: logisticsLoading } = useEventLogisticsQuery(eventId);
  const { data: coaches = [] } = useCoachesQuery();
  const { invalidateEvent, invalidateEvents, invalidateLogistics } =
    useInvalidateEventFlowQueries();
  const { confirmDialog, notify } = useNotifications();
  const [isArchiving, setIsArchiving] = useState(false);

  const event = eventId ? (fetchedEvent ?? null) : loadSampleEvent();
  const isLoading = authLoading || (!!user && !!eventId && (eventLoading || logisticsLoading));

  const handleToggleArchive = async () => {
    if (!eventId || !event) return;
    const isCurrentlyArchived = event.status === 'archived';
    const nextStatus = isCurrentlyArchived ? 'active' : 'archived';
    if (!isCurrentlyArchived) {
      const confirmed = await confirmDialog({
        title: 'Archive event?',
        message: `Archive "${event.name}"? It will be hidden from the active Gantt timeline, and you can restore it anytime.`,
        confirmLabel: 'Archive Event',
        cancelLabel: 'Cancel',
        variant: 'warning',
      });
      if (!confirmed) return;
    }

    try {
      setIsArchiving(true);
      await updateEvent(eventId, { status: nextStatus });
      await Promise.all([invalidateEvent(eventId), invalidateEvents()]);
      notify(
        nextStatus === 'archived'
          ? `"${event.name}" archived and hidden from active timelines.`
          : `"${event.name}" restored to active events.`,
        { type: 'success' }
      );
    } catch (error) {
      console.error('Error toggling archive status:', error);
      notify('Please try again.', {
        type: 'error',
        title: 'Failed to update archive status',
      });
    } finally {
      setIsArchiving(false);
    }
  };

  // Hydrate editable state once per loaded event
  useEffect(() => {
    if (!event || isLoading) return;
    const hydrationKey = `${event.id}:${fetchedLogistics?.id ?? 'defaults'}`;
    if (hydratedForEventRef.current === hydrationKey) return;
    hydratedForEventRef.current = hydrationKey;

    const defaultTemplateType =
      event.eventType === 'fdob'
        ? 'fdob'
        : event.eventType === 'popup-class'
          ? 'popup'
          : 'major';

    if (fetchedLogistics) {
      setTeamMembers(fetchedLogistics.teamMembers || []);
      setActivities(fetchedLogistics.activities || []);
      setDayOfSchedule(fetchedLogistics.dayOfSchedule || []);
      setContacts((fetchedLogistics.contacts as LogisticsContact[]) || []);
      setEquipmentChecklist(
        fetchedLogistics.equipmentChecklist && fetchedLogistics.equipmentChecklist.length > 0
          ? fetchedLogistics.equipmentChecklist
          : createDefaultEquipmentChecklist(event)
      );
      setPlanningChecklist(
        fetchedLogistics.planningChecklist && fetchedLogistics.planningChecklist.length > 0
          ? fetchedLogistics.planningChecklist
          : createChecklistFromTemplate(defaultTemplateType)
      );
      setSubEvents(
        fetchedLogistics.subEvents && fetchedLogistics.subEvents.length > 0
          ? fetchedLogistics.subEvents
          : event.eventType === 'fdob'
            ? createDefaultFdobSubEvents(event)
            : []
      );
      setQuickLinks(fetchedLogistics.quickLinks || []);
    } else {
      setTeamMembers(createDefaultTeam(event));
      setActivities(createDefaultActivities(event));
      setDayOfSchedule(createDefaultSchedule(event));
      setEquipmentChecklist(createDefaultEquipmentChecklist(event));
      setPlanningChecklist(createChecklistFromTemplate(defaultTemplateType));
      setSubEvents(event.eventType === 'fdob' ? createDefaultFdobSubEvents(event) : []);
      setQuickLinks([]);
      setContacts([]);
    }
  }, [event, fetchedLogistics, isLoading]);

  const persistLogistics = async (overrides?: {
    teamMembers?: LogisticsTeamMember[];
    activities?: EventActivity[];
    dayOfSchedule?: DayOfSchedule[];
    equipmentChecklist?: EquipmentItem[];
    planningChecklist?: PlanningChecklistItem[];
    subEvents?: SubEvent[];
    quickLinks?: EventQuickLink[];
    contacts?: LogisticsContact[];
  }) => {
    if (!eventId) return;

    try {
      setSaveStatus('saving');
      await saveEventLogistics(eventId, {
        teamMembers: overrides?.teamMembers ?? teamMembers,
        activities: overrides?.activities ?? activities,
        dayOfSchedule: overrides?.dayOfSchedule ?? dayOfSchedule,
        equipmentChecklist: overrides?.equipmentChecklist ?? equipmentChecklist,
        planningChecklist: overrides?.planningChecklist ?? planningChecklist,
        subEvents: overrides?.subEvents ?? subEvents,
        quickLinks: overrides?.quickLinks ?? quickLinks,
        contacts: overrides?.contacts ?? contacts,
      });
      await invalidateLogistics(eventId);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      console.error('Error saving event hub data to Firebase:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  const handleAddQuickLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLinkLabel.trim() || !newLinkValue.trim()) return;
    setQuickLinks((prev) => [
      ...prev,
      {
        id: `link-${Date.now()}`,
        label: newLinkLabel.trim(),
        urlOrRef: newLinkValue.trim(),
      },
    ]);
    setNewLinkLabel('');
    setNewLinkValue('');
    setShowAddLink(false);
  };

  const isLogisticsComplete = () => {
    if (!event) return false;
    const hasEventLead = teamMembers.some(
      (member) => member.role === 'Event Lead' && member.name !== 'Unassigned'
    );
    return hasEventLead && dayOfSchedule.length > 0 && activities.length > 0;
  };

  const handlePrint = () => {
    if (!event) return;
    printEventSchedule(event, dayOfSchedule, teamMembers, activities);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Event Hub...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Event Not Found</h2>
          <p className="text-gray-600 mb-4">
            The event you&apos;re looking for doesn&apos;t exist or requires sign-in.
          </p>
          <Link href="/" className="text-primary-600 hover:text-primary-700">
            Return to Calendar
          </Link>
        </div>
      </div>
    );
  }

  const anchorBadge = ANCHOR_EVENTS.find((a) => a.value === event.anchorEvent);
  const completedTasks = planningChecklist.filter((i) => i.status === 'completed').length;
  const assignedCoaches = teamMembers.filter((m) => m.name !== 'Unassigned');
  const confirmedCoaches = assignedCoaches.filter((m) => m.status === 'confirmed').length;
  const packedEquipment = equipmentChecklist.filter((i) => i.packed).length;

  const hubTabs: Array<{
    id: HubTab;
    label: string;
    icon: typeof ClipboardList;
    badge: string;
    complete: boolean;
  }> = [
    {
      id: 'checklist',
      label: 'Checklist',
      icon: ClipboardList,
      badge: `${completedTasks}/${planningChecklist.length}`,
      complete: planningChecklist.length > 0 && completedTasks === planningChecklist.length,
    },
    {
      id: 'subevents',
      label: 'Mini-Events',
      icon: Layers,
      badge: `${subEvents.length}`,
      complete: subEvents.length > 0 && subEvents.every((s) => s.status === 'completed'),
    },
    {
      id: 'briefings',
      label: 'Role Briefings',
      icon: UserCheck,
      badge: 'Auto',
      complete: assignedCoaches.length > 0 || planningChecklist.some((i) => i.personInCharge),
    },
    {
      id: 'team',
      label: 'Team & Stations',
      icon: Users,
      badge: `${confirmedCoaches}/${teamMembers.length}`,
      complete: teamMembers.some((m) => m.role === 'Event Lead' && m.name !== 'Unassigned'),
    },
    {
      id: 'activities',
      label: 'Stations & Flow',
      icon: Calendar,
      badge: `${activities.length}`,
      complete: activities.length > 0,
    },
    {
      id: 'schedule',
      label: 'Day Schedule',
      icon: Clock,
      badge: `${dayOfSchedule.length}`,
      complete: dayOfSchedule.length > 0,
    },
    {
      id: 'equipment',
      label: 'Equipment Kit',
      icon: Package,
      badge: `${packedEquipment}/${equipmentChecklist.length}`,
      complete: equipmentChecklist.length > 0 && packedEquipment === equipmentChecklist.length,
    },
    {
      id: 'contacts',
      label: 'Contacts',
      icon: User,
      badge: `${contacts.length}`,
      complete: contacts.length > 0,
    },
  ];

  const coachBrief = generateCoachBriefEmail(
    event,
    teamMembers,
    activities,
    dayOfSchedule,
    equipmentChecklist
  );
  const recipientEmails = Array.from(
    new Set(
      teamMembers
        .map((m) => m.email?.trim())
        .filter((email): email is string => Boolean(email))
    )
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4 gap-4">
            <Link
              href="/"
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 text-sm font-medium"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Back to Calendar</span>
            </Link>

            <div className="text-center min-w-0">
              <div className="flex items-center justify-center space-x-2">
                <h1 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">
                  {event.name}
                </h1>
                {event.status === 'archived' && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-gray-200 text-gray-700 flex-shrink-0">
                    Archived
                  </span>
                )}
                {anchorBadge && (
                  <span
                    className="px-2 py-0.5 text-xs font-semibold rounded-full text-white flex-shrink-0"
                    style={{ backgroundColor: anchorBadge.color }}
                  >
                    {anchorBadge.shortLabel}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-gray-500 truncate">
                {event.date || 'Date TBD'} • {event.time || 'TBD'}–{event.eventEndTime || 'TBD'} •{' '}
                {event.location || 'Location TBD'}
              </p>
            </div>

            <div className="flex items-center space-x-2">
              {eventId && (
                <button
                  type="button"
                  onClick={handleToggleArchive}
                  disabled={isArchiving}
                  className={`hidden sm:inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium border transition-colors disabled:opacity-50 ${
                    event.status === 'archived'
                      ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                  title={
                    event.status === 'archived'
                      ? 'Restore event to active timeline'
                      : 'Archive event to hide it from the active Gantt timeline'
                  }
                >
                  {event.status === 'archived' ? (
                    <>
                      <ArchiveRestore className="h-4 w-4" />
                      <span>Restore</span>
                    </>
                  ) : (
                    <>
                      <Archive className="h-4 w-4" />
                      <span>Archive</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowCoachBriefModal(true)}
                className="hidden md:inline-flex items-center space-x-1.5 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium"
              >
                <Mail className="h-4 w-4" />
                <span>Coach Email</span>
              </button>

              {saveStatus === 'saving' ? (
                <button
                  disabled
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-600 border border-gray-200 rounded-lg font-medium cursor-not-allowed text-sm"
                >
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-gray-600"></div>
                  <span className="hidden sm:inline">Saving...</span>
                </button>
              ) : saveStatus === 'saved' ? (
                <button className="flex items-center space-x-2 px-4 py-2 bg-green-100 text-green-800 border border-green-200 rounded-lg font-medium text-sm">
                  <Check className="h-4 w-4" />
                  <span className="hidden sm:inline">Saved!</span>
                </button>
              ) : saveStatus === 'error' ? (
                <button className="flex items-center space-x-2 px-4 py-2 bg-red-100 text-red-800 border border-red-200 rounded-lg font-medium text-sm">
                  <AlertCircle className="h-4 w-4" />
                  <span className="hidden sm:inline">Error</span>
                </button>
              ) : (
                <ModalButton
                  variant="save"
                  onClick={() => persistLogistics()}
                  icon={<Save className="h-4 w-4" />}
                >
                  Save
                </ModalButton>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Manager Snapshot + Quick Links */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Readiness Summary */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-semibold text-gray-900">Event Hub Readiness</h2>
                <p className="text-xs text-gray-500">
                  Track committee checklist progress, coach confirmations, and day-of prep in one place
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg"
                >
                  Print Run-of-Show
                </button>
                {isLogisticsComplete() && (
                  <button
                    type="button"
                    onClick={() => setShowCompletionModal(true)}
                    className="px-3 py-1.5 text-xs font-medium text-green-800 bg-green-100 hover:bg-green-200 rounded-lg"
                  >
                    Summary
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('checklist')}
                className="text-left p-3 rounded-lg border bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="text-xs text-gray-500">Checklist Tasks</div>
                <div className="text-xl font-bold text-gray-900 mt-0.5">
                  {completedTasks}/{planningChecklist.length}
                </div>
                <div className="text-xs text-green-700 mt-0.5">
                  {planningChecklist.length > 0
                    ? `${Math.round((completedTasks / planningChecklist.length) * 100)}% done`
                    : 'No tasks'}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('team')}
                className="text-left p-3 rounded-lg border bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="text-xs text-gray-500">Coaches Confirmed</div>
                <div className="text-xl font-bold text-gray-900 mt-0.5">
                  {confirmedCoaches}/{teamMembers.length}
                </div>
                <div className="text-xs text-blue-700 mt-0.5">
                  {assignedCoaches.length} assigned
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('equipment')}
                className="text-left p-3 rounded-lg border bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="text-xs text-gray-500">Equipment Packed</div>
                <div className="text-xl font-bold text-gray-900 mt-0.5">
                  {packedEquipment}/{equipmentChecklist.length}
                </div>
                <div className="text-xs text-gray-600 mt-0.5">Kit readiness</div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('briefings')}
                className="text-left p-3 rounded-lg border bg-indigo-50/70 hover:bg-indigo-100/70 border-indigo-200 transition-colors"
              >
                <div className="text-xs text-indigo-700">Role Briefings</div>
                <div className="text-xl font-bold text-indigo-900 mt-0.5">Ready</div>
                <div className="text-xs text-indigo-700 mt-0.5">Copy per person →</div>
              </button>
            </div>
          </div>

          {/* Pinned Quick Links & Ticket IDs */}
          <div className="bg-white rounded-lg shadow-sm border p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-1.5">
                  <Link2 className="h-4 w-4 text-primary-600" />
                  <h2 className="text-base font-semibold text-gray-900">Pinned Links &amp; IDs</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddLink((v) => !v)}
                  className="text-xs font-medium text-primary-600 hover:text-primary-700 inline-flex items-center space-x-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>

              {showAddLink && (
                <form onSubmit={handleAddQuickLink} className="space-y-2 mb-3 p-2.5 bg-gray-50 rounded border">
                  <input
                    type="text"
                    placeholder="Label (e.g., GEMS Ticket, Wave Tracker)"
                    value={newLinkLabel}
                    onChange={(e) => setNewLinkLabel(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border rounded bg-white"
                    required
                  />
                  <input
                    type="text"
                    placeholder="URL or Ticket ID (e.g., ID: 524292 or https://...)"
                    value={newLinkValue}
                    onChange={(e) => setNewLinkValue(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border rounded bg-white"
                    required
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddLink(false)}
                      className="text-xs text-gray-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-2.5 py-1 text-xs bg-primary-600 text-white rounded"
                    >
                      Pin
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                {quickLinks.length === 0 ? (
                  <p className="text-xs text-gray-500">
                    Pin GEMS ticket IDs, GUTS move tickets, Wave Tracker, or FAQ docs here.
                  </p>
                ) : (
                  quickLinks.map((link) => {
                    const isUrl = /^https?:\/\//i.test(link.urlOrRef);
                    return (
                      <div
                        key={link.id}
                        className="flex items-center justify-between text-xs bg-gray-50 px-2.5 py-1.5 rounded border"
                      >
                        <div className="min-w-0 truncate">
                          <span className="font-medium text-gray-800">{link.label}: </span>
                          {isUrl ? (
                            <a
                              href={link.urlOrRef}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary-600 hover:underline inline-flex items-center space-x-1"
                            >
                              <span className="truncate">{link.urlOrRef}</span>
                              <ExternalLink className="h-3 w-3 flex-shrink-0" />
                            </a>
                          ) : (
                            <span className="text-gray-600">{link.urlOrRef}</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setQuickLinks((prev) => prev.filter((l) => l.id !== link.id))
                          }
                          className="text-gray-400 hover:text-red-600 ml-2 flex-shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Unified Hub Tabs */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="border-b">
            <nav className="flex flex-wrap gap-x-4 px-4 sm:px-6">
              {hubTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-1.5 py-3.5 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                      isActive
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.5 text-xs rounded-full ${
                        tab.complete
                          ? 'bg-green-100 text-green-800'
                          : isActive
                            ? 'bg-primary-100 text-primary-700'
                            : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'checklist' && (
              <PlanningChecklistTab
                eventName={event.name}
                items={planningChecklist}
                onChange={setPlanningChecklist}
              />
            )}

            {activeTab === 'subevents' && (
              <SubEventsTab
                event={event}
                subEvents={subEvents}
                onChange={setSubEvents}
              />
            )}

            {activeTab === 'briefings' && (
              <RoleBriefingsTab
                event={event}
                checklist={planningChecklist}
                teamMembers={teamMembers}
                schedule={dayOfSchedule}
              />
            )}

            {activeTab === 'team' && (
              <TeamTab
                teamMembers={teamMembers}
                coaches={coaches}
                onAddMember={async (member) => {
                  const updated = [...teamMembers, member];
                  setTeamMembers(updated);
                  await persistLogistics({ teamMembers: updated });
                }}
                onUpdateMember={(updatedMember) =>
                  setTeamMembers((prev) =>
                    prev.map((m) => (m.id === updatedMember.id ? updatedMember : m))
                  )
                }
                onRemoveMember={(id) =>
                  setTeamMembers((prev) => prev.filter((m) => m.id !== id))
                }
              />
            )}

            {activeTab === 'activities' && (
              <ActivitiesTab
                activities={activities}
                coaches={coaches}
                onAddActivity={(activity) => setActivities((prev) => [...prev, activity])}
                onUpdateActivity={(updatedActivity) =>
                  setActivities((prev) =>
                    prev.map((a) => (a.id === updatedActivity.id ? updatedActivity : a))
                  )
                }
                onRemoveActivity={(id) =>
                  setActivities((prev) => prev.filter((a) => a.id !== id))
                }
              />
            )}

            {activeTab === 'schedule' && (
              <ScheduleTab
                schedule={dayOfSchedule}
                coaches={coaches}
                onAddItem={(item) => setDayOfSchedule((prev) => [...prev, item])}
                onUpdateItem={(updatedItem) =>
                  setDayOfSchedule((prev) =>
                    prev.map((i) => (i.id === updatedItem.id ? updatedItem : i))
                  )
                }
                onRemoveItem={(id) =>
                  setDayOfSchedule((prev) => prev.filter((i) => i.id !== id))
                }
              />
            )}

            {activeTab === 'equipment' && (
              <EquipmentTab
                equipment={equipmentChecklist}
                onTogglePacked={(id) =>
                  setEquipmentChecklist((prev) =>
                    prev.map((item) =>
                      item.id === id ? { ...item, packed: !item.packed } : item
                    )
                  )
                }
                onAddItem={(item) => setEquipmentChecklist((prev) => [...prev, item])}
                onRemoveItem={(id) =>
                  setEquipmentChecklist((prev) => prev.filter((item) => item.id !== id))
                }
              />
            )}

            {activeTab === 'contacts' && (
              <ContactsTab
                event={event}
                teamMembers={teamMembers}
                contacts={contacts}
                venueContact={venueContact}
                emergencyContact={emergencyContact}
                onAddContact={(contact) => setContacts((prev) => [...prev, contact])}
                onRemoveContact={(id) =>
                  setContacts((prev) => prev.filter((c) => c.id !== id))
                }
                onVenueContactChange={setVenueContact}
                onEmergencyContactChange={setEmergencyContact}
              />
            )}
          </div>
        </div>
      </main>

      <CompletionModal
        isOpen={showCompletionModal}
        assignedTeamCount={assignedCoaches.length}
        activitiesCount={activities.length}
        scheduleCount={dayOfSchedule.length}
        contactsCount={contacts.length}
        onPrint={handlePrint}
        onClose={() => setShowCompletionModal(false)}
      />

      <CoachBriefModal
        isOpen={showCoachBriefModal}
        subject={coachBrief.subject}
        body={coachBrief.body}
        recipientEmails={recipientEmails}
        onClose={() => setShowCoachBriefModal(false)}
      />
    </div>
  );
}