'use client';

import { motion } from 'framer-motion';
import { Archive, ArchiveRestore, Copy } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

import ModalHeader from '@/components/ModalHeader';
import { useNotifications } from '@/contexts/NotificationContext';
import {
  ANCHOR_EVENTS,
  CHALLENGE_KITS,
  DEFAULT_GEMS_DETAILS,
  EVENT_COLORS,
  EVENT_SCOPES,
  EVENT_TYPES,
  MARKETING_CHANNELS,
  TICKETING_OPTIONS,
} from '@/lib/event-constants';
import { getEventContactPerson, TeamMember } from '@/lib/role-utils';
import { Coach, EventData } from '@/lib/types';

interface EventInfoModalProps {
  event: EventData | null;
  isOpen: boolean;
  coaches: Coach[];
  teamMembers: TeamMember[];
  onChange: (updated: EventData) => void;
  onSave: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export default function EventInfoModal({
  event,
  isOpen,
  coaches,
  teamMembers,
  onChange,
  onSave,
  onDelete,
  onClose,
}: EventInfoModalProps) {
  const router = useRouter();
  const { confirmDialog } = useNotifications();
  const initialSnapshotRef = useRef<string | null>(null);
  const trackedEventIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (isOpen && event) {
      if (trackedEventIdRef.current !== event.id) {
        trackedEventIdRef.current = event.id;
        initialSnapshotRef.current = JSON.stringify(event);
      }
    } else if (!isOpen) {
      trackedEventIdRef.current = null;
      initialSnapshotRef.current = null;
    }
  }, [isOpen, event]);

  const hasUnsavedChanges =
    Boolean(isOpen && event && initialSnapshotRef.current) &&
    JSON.stringify(event) !== initialSnapshotRef.current;

  const handleRequestClose = async () => {
    if (hasUnsavedChanges) {
      const confirmed = await confirmDialog({
        title: 'Discard unsaved changes?',
        message: 'You have unsaved edits to this event. Closing now will discard them.',
        confirmLabel: 'Discard & Close',
        cancelLabel: 'Keep Editing',
        variant: 'warning',
      });
      if (!confirmed) return;
    }
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleRequestClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!isOpen || !event) return null;

  const eventLead = getEventContactPerson(teamMembers);
  const otherCoaches = coaches.filter((coach) => !eventLead || coach.name !== eventLead.name);
  const selectedKits = event.challengeKits || [];

  const handleCloneEvent = () => {
    const clonedDraft = {
      eventName: `${event.name} (Copy)`,
      eventDate: '',
      eventTime: event.time || '12:30',
      eventEndTime: event.eventEndTime || '14:30',
      eventLocation: event.location || '',
      eventScope: event.eventScope || 'team',
      pointOfContact: event.pointOfContact || { name: '', email: '', phone: '' },
      eventPurpose: event.eventPurpose || '',
      teamRoles: event.teamRoles || [],
      marketingChannels: event.marketingChannels || [],
      ticketingNeeds: event.ticketingNeeds || '',
      gemsDetails: event.gemsDetails || '',
      specialRequirements: event.specialRequirements || '',
      otherNotes: event.otherNotes || '',
      eventType: event.eventType || 'popup-class',
      anchorEvent: event.anchorEvent || '',
      challengeKits: event.challengeKits || [],
    };
    localStorage.setItem('eventflow-draft', JSON.stringify(clonedDraft));
    onClose();
    router.push('/event-setup');
  };

  const toggleChallengeKit = (kitId: string) => {
    const nextKits = selectedKits.includes(kitId)
      ? selectedKits.filter((id) => id !== kitId)
      : [...selectedKits, kitId];
    onChange({ ...event, challengeKits: nextKits });
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleRequestClose();
        }
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto m-4"
      >
        <ModalHeader
          title="🎯 Edit Event Details"
          subtitle={
            hasUnsavedChanges
              ? 'You have unsaved changes — click Save before closing'
              : 'Modify event information and settings'
          }
          eventId={event.id}
          onDelete={onDelete}
          onSave={onSave}
          onClose={handleRequestClose}
        />

        <div className="px-8 pt-4 flex items-center justify-between gap-2">
          <div>
            {hasUnsavedChanges && (
              <span className="inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                ● Unsaved changes
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onChange({
                ...event,
                status: event.status === 'archived' ? 'active' : 'archived',
              })
            }
            className={`inline-flex items-center space-x-2 px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors ${
              event.status === 'archived'
                ? 'text-amber-800 bg-amber-50 hover:bg-amber-100 border-amber-300'
                : 'text-gray-700 bg-gray-50 hover:bg-gray-100 border-gray-200'
            }`}
            title="Toggle archived status (click Save to persist)"
          >
            {event.status === 'archived' ? (
              <>
                <ArchiveRestore className="h-4 w-4" />
                <span>Restore Event</span>
              </>
            ) : (
              <>
                <Archive className="h-4 w-4" />
                <span>Archive Event</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleCloneEvent}
            className="inline-flex items-center space-x-2 px-3 py-1.5 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors"
            title="Duplicate this event into the setup wizard for your next pop-up"
          >
            <Copy className="h-4 w-4" />
            <span>Clone as New Event</span>
          </button>
          </div>
        </div>

        <div className="p-8 pt-4 space-y-8">
          {/* Event Title and Color */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Event Title</label>
              <input
                type="text"
                value={event.name}
                onChange={(e) => onChange({ ...event, name: e.target.value })}
                className="form-input w-full text-lg font-semibold"
                placeholder="Event title..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Event Color</label>
              <div className="flex space-x-2">
                {EVENT_COLORS.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => onChange({ ...event, color: color.value })}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      event.color === color.value
                        ? 'border-gray-800 scale-110'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.label}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Date and Time Information */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                value={event.date}
                onChange={(e) => onChange({ ...event, date: e.target.value })}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
              <input
                type="time"
                value={event.time}
                onChange={(e) => onChange({ ...event, time: e.target.value })}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
              <input
                type="time"
                value={event.eventEndTime || ''}
                onChange={(e) => onChange({ ...event, eventEndTime: e.target.value })}
                className="form-input w-full"
              />
            </div>
          </div>

          {/* Event Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Event Description
            </label>
            <textarea
              value={event.eventPurpose}
              onChange={(e) => onChange({ ...event, eventPurpose: e.target.value })}
              className="form-input w-full h-24"
              placeholder="Event description..."
              rows={3}
            />
          </div>

          {/* Contact Person and Location */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contact Person
                {eventLead && !event.pointOfContact.name ? (
                  <span className="text-xs text-blue-600 ml-1">
                    (Suggested: {eventLead.name})
                  </span>
                ) : null}
              </label>
              <select
                value={event.pointOfContact.name}
                onChange={(e) => {
                  const selectedCoach = coaches.find((coach) => coach.name === e.target.value);
                  if (selectedCoach) {
                    onChange({
                      ...event,
                      pointOfContact: {
                        name: selectedCoach.name,
                        email: selectedCoach.email,
                        phone: selectedCoach.phone,
                      },
                    });
                  }
                }}
                className="form-input w-full"
              >
                <option value="">Select a contact person</option>
                {eventLead && (
                  <option key={`event-lead-${eventLead.name}`} value={eventLead.name}>
                    {eventLead.name} (Event Lead - Default)
                  </option>
                )}
                {otherCoaches.map((coach) => (
                  <option key={coach.id} value={coach.name}>
                    {coach.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input
                type="text"
                value={event.location}
                onChange={(e) => onChange({ ...event, location: e.target.value })}
                className="form-input w-full"
                placeholder="Event location"
              />
            </div>
          </div>

          {/* Event Type, Anchor Series & Scope */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Event Type</label>
              <select
                value={event.eventType}
                onChange={(e) => onChange({ ...event, eventType: e.target.value })}
                className="form-input w-full"
              >
                <option value="">Select event type</option>
                {EVENT_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Anchor Event Series
              </label>
              <select
                value={event.anchorEvent || ''}
                onChange={(e) => onChange({ ...event, anchorEvent: e.target.value })}
                className="form-input w-full"
              >
                <option value="">None / Standalone</option>
                {ANCHOR_EVENTS.map((anchor) => (
                  <option key={anchor.value} value={anchor.value}>
                    {anchor.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Event Scope</label>
              <select
                value={event.eventScope}
                onChange={(e) =>
                  onChange({ ...event, eventScope: e.target.value as 'team' | 'individual' })
                }
                className="form-input w-full"
              >
                {EVENT_SCOPES.map((scope) => (
                  <option key={scope.value} value={scope.value}>
                    {scope.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Challenge & Equipment Kits */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Pop-Up Challenge Kits
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(['physical', 'mental'] as const).map((category) => (
                <div key={category}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                    {category === 'physical' ? 'Physical Stations' : 'Mental / Reactive Stations'}
                  </p>
                  <div className="space-y-2">
                    {CHALLENGE_KITS.filter((k) => k.category === category).map((kit) => (
                      <label
                        key={kit.id}
                        className="flex items-start space-x-2 p-2 bg-white rounded border border-gray-200 cursor-pointer hover:border-primary-300"
                      >
                        <input
                          type="checkbox"
                          checked={selectedKits.includes(kit.id)}
                          onChange={() => toggleChallengeKit(kit.id)}
                          className="mt-0.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <div className="text-sm">
                          <div className="font-medium text-gray-900">
                            {kit.name}{' '}
                            <span className="text-xs text-gray-500 font-normal">
                              ({kit.duration})
                            </span>
                          </div>
                          <div className="text-xs text-gray-500">{kit.scoringMetric}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Marketing Channels & GEMS Ticket */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Marketing Channels
              </label>
              <div className="space-y-3">
                {MARKETING_CHANNELS.map((channel) => (
                  <label key={channel.id} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={event.marketingChannels.includes(channel.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          onChange({
                            ...event,
                            marketingChannels: [...event.marketingChannels, channel.id],
                          });
                        } else {
                          onChange({
                            ...event,
                            marketingChannels: event.marketingChannels.filter(
                              (c) => c !== channel.id
                            ),
                          });
                        }
                      }}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">{channel.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                GEMS Ticket Needed?
              </label>
              <div className="space-y-3">
                {TICKETING_OPTIONS.map((option) => (
                  <label key={option.value} className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="ticketingNeeds"
                      value={option.value}
                      checked={event.ticketingNeeds === option.value}
                      onChange={(e) => onChange({ ...event, ticketingNeeds: e.target.value })}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>

              {event.ticketingNeeds === 'yes' && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    GEMS Ticket Details
                  </label>
                  <textarea
                    value={event.gemsDetails || DEFAULT_GEMS_DETAILS}
                    onChange={(e) => onChange({ ...event, gemsDetails: e.target.value })}
                    className="form-input w-full h-24"
                    placeholder="Specify quantities needed..."
                    rows={4}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Special Requirements */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Special Requirements
            </label>
            <textarea
              value={event.specialRequirements || ''}
              onChange={(e) => onChange({ ...event, specialRequirements: e.target.value })}
              className="form-input w-full h-20"
              placeholder="Special requirements for this event..."
            />
          </div>

          {/* Other Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Other Notes</label>
            <textarea
              value={event.otherNotes || ''}
              onChange={(e) => onChange({ ...event, otherNotes: e.target.value })}
              className="form-input w-full h-20"
              placeholder="Additional notes and comments..."
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
