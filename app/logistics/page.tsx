'use client';

import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Mail,
  Package,
  Save,
  User,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import ModalButton from '@/components/ModalButton';
import ActivitiesTab from '@/components/logistics/ActivitiesTab';
import CoachBriefModal from '@/components/logistics/CoachBriefModal';
import CompletionModal from '@/components/logistics/CompletionModal';
import ContactsTab from '@/components/logistics/ContactsTab';
import EquipmentTab from '@/components/logistics/EquipmentTab';
import ScheduleTab from '@/components/logistics/ScheduleTab';
import TeamTab from '@/components/logistics/TeamTab';
import { useAuth } from '@/contexts/AuthContext';
import {
  useCoachesQuery,
  useEventLogisticsQuery,
  useEventQuery,
  useInvalidateEventFlowQueries,
} from '@/hooks/useFirestoreQueries';
import { ANCHOR_EVENTS } from '@/lib/event-constants';
import { saveEventLogistics } from '@/lib/firebase-coaches';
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

type LogisticsTab = 'team' | 'activities' | 'schedule' | 'equipment' | 'contacts';

export default function EventLogistics() {
  const { user, isLoading: authLoading } = useAuth();
  const [eventId, setEventId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<LogisticsTab>('team');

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
  }, []);

  const { data: fetchedEvent, isLoading: eventLoading } = useEventQuery(eventId);
  const { data: fetchedLogistics, isLoading: logisticsLoading } = useEventLogisticsQuery(eventId);
  const { data: coaches = [] } = useCoachesQuery();
  const { invalidateLogistics } = useInvalidateEventFlowQueries();

  const event = eventId ? (fetchedEvent ?? null) : loadSampleEvent();
  const isLoading = authLoading || (!!user && !!eventId && (eventLoading || logisticsLoading));

  // Hydrate editable state once per loaded event
  useEffect(() => {
    if (!event || isLoading) return;
    const hydrationKey = `${event.id}:${fetchedLogistics?.id ?? 'defaults'}`;
    if (hydratedForEventRef.current === hydrationKey) return;
    hydratedForEventRef.current = hydrationKey;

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
    } else {
      setTeamMembers(createDefaultTeam(event));
      setActivities(createDefaultActivities(event));
      setDayOfSchedule(createDefaultSchedule(event));
      setEquipmentChecklist(createDefaultEquipmentChecklist(event));
      setContacts([]);
    }
  }, [event, fetchedLogistics, isLoading]);

  const persistLogistics = async (overrides?: {
    teamMembers?: LogisticsTeamMember[];
    activities?: EventActivity[];
    dayOfSchedule?: DayOfSchedule[];
    equipmentChecklist?: EquipmentItem[];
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
        contacts: overrides?.contacts ?? contacts,
      });
      await invalidateLogistics(eventId);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      console.error('Error saving logistics to Firebase:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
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
          <p className="text-gray-600">Loading logistics...</p>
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
  const packedEquipmentCount = equipmentChecklist.filter((i) => i.packed).length;

  const progressTabs = [
    {
      id: 'team' as const,
      label: 'Team & Stations',
      icon: Users,
      number: 1,
      complete: teamMembers.some((m) => m.role === 'Event Lead' && m.name !== 'Unassigned'),
      description: 'Assign & confirm coaches',
    },
    {
      id: 'activities' as const,
      label: 'Stations & Flow',
      icon: Calendar,
      number: 2,
      complete: activities.length > 0,
      description: 'Challenge stations & leaders',
    },
    {
      id: 'schedule' as const,
      label: 'Day Schedule',
      icon: Clock,
      number: 3,
      complete: dayOfSchedule.length > 0,
      description: 'Setup, run, teardown',
    },
    {
      id: 'equipment' as const,
      label: 'Equipment Kit',
      icon: Package,
      number: 4,
      complete:
        equipmentChecklist.length > 0 && packedEquipmentCount === equipmentChecklist.length,
      description: `${packedEquipmentCount}/${equipmentChecklist.length} packed`,
    },
    {
      id: 'contacts' as const,
      label: 'Contact List',
      icon: User,
      number: 5,
      complete: contacts.length > 0,
      description: 'Venue & key contacts',
    },
  ];

  const sortedSchedule = [...dayOfSchedule].sort((a, b) => a.time.localeCompare(b.time));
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
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <Link href="/" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="h-5 w-5" />
              <span>Back to Calendar</span>
            </Link>
            <div className="text-center">
              <div className="flex items-center justify-center space-x-2">
                <h1 className="text-xl font-semibold text-gray-900">Day-of Logistics</h1>
                {anchorBadge && (
                  <span
                    className="px-2 py-0.5 text-xs font-semibold rounded-full text-white"
                    style={{ backgroundColor: anchorBadge.color }}
                  >
                    {anchorBadge.shortLabel}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500">{event.name}</p>
            </div>
            {saveStatus === 'saving' ? (
              <button
                disabled
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-600 border border-gray-200 rounded-lg font-medium cursor-not-allowed"
              >
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-gray-600"></div>
                <span className="hidden md:inline">Saving...</span>
              </button>
            ) : saveStatus === 'saved' ? (
              <button className="flex items-center space-x-2 px-4 py-2 bg-green-100 text-green-800 border border-green-200 rounded-lg font-medium">
                <Check className="h-4 w-4" />
                <span className="hidden md:inline">Saved!</span>
              </button>
            ) : saveStatus === 'error' ? (
              <button className="flex items-center space-x-2 px-4 py-2 bg-red-100 text-red-800 border border-red-200 rounded-lg font-medium">
                <AlertCircle className="h-4 w-4" />
                <span className="hidden md:inline">Error</span>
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
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Completion Progress */}
        <div className="bg-white rounded-lg shadow-sm border mb-8">
          <div className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Logistics Planning Progress</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Complete all sections below to finish your logistics planning
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => setShowCoachBriefModal(true)}
                  className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  <span>Coach Brief Email</span>
                </button>
                {isLogisticsComplete() && (
                  <ModalButton
                    variant="logistics"
                    onClick={() => setShowCompletionModal(true)}
                    icon={<Check className="h-4 w-4" />}
                  >
                    Review &amp; Complete
                  </ModalButton>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {progressTabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <div
                    key={tab.id}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      tab.complete
                        ? 'border-green-200 bg-green-50'
                        : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3 mb-2">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          tab.complete ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
                        }`}
                      >
                        {tab.complete ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                      </div>
                      <div className="min-w-0">
                        <h4
                          className={`font-medium text-sm truncate ${
                            tab.complete ? 'text-green-900' : 'text-gray-900'
                          }`}
                        >
                          {tab.label}
                        </h4>
                        <p
                          className={`text-xs truncate ${
                            tab.complete ? 'text-green-700' : 'text-gray-600'
                          }`}
                        >
                          {tab.complete ? 'Ready' : tab.description}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full text-sm font-medium py-1.5 px-3 rounded transition-colors ${
                        tab.complete
                          ? 'bg-green-100 text-green-800 hover:bg-green-200'
                          : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                      }`}
                    >
                      {tab.complete ? 'Review' : 'Open'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Day-of Schedule Preview */}
        <div className="bg-white rounded-lg shadow-sm border mb-8">
          <div className="p-6 border-b">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Day-of Schedule Preview</h2>
                <p className="text-gray-600 mt-1">
                  Your event day timeline. Use the setup tabs below to configure stations, coaches,
                  equipment, and schedule items.
                </p>
              </div>
              <ModalButton
                variant="logistics"
                onClick={handlePrint}
                icon={
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                    />
                  </svg>
                }
              >
                Print Schedule
              </ModalButton>
            </div>
          </div>

          <div className="p-6">
            <div className="space-y-2">
              {sortedSchedule.length > 0 ? (
                sortedSchedule.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-gray-200 rounded-lg overflow-hidden"
                  >
                    <div className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center space-x-3">
                        <div className="text-sm font-medium text-gray-900 min-w-[60px]">
                          {item.time}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{item.activity}</div>
                          <div className="text-sm text-gray-600">{item.location}</div>
                        </div>
                      </div>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {item.responsible}
                      </span>
                    </div>
                    {item.notes && (
                      <div className="px-4 pb-4">
                        <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                          <span className="font-medium">Notes:</span> {item.notes}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>
                    No schedule items yet. Use the Day Schedule tab below to build your day-of
                    timeline.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Setup Tabs */}
        <div className="bg-white rounded-lg shadow-sm border mb-8">
          <div className="border-b">
            <div className="px-6 py-4">
              <h3 className="text-lg font-semibold text-gray-900">Setup Your Day-of Schedule</h3>
              <p className="text-sm text-gray-600 mt-1">
                Configure the components that will build your event day timeline.
              </p>
            </div>
            <nav className="flex space-x-8 px-6 overflow-x-auto">
              {progressTabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        activeTab === tab.id
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {tab.number}
                    </div>
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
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
        assignedTeamCount={teamMembers.filter((m) => m.name !== 'Unassigned').length}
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