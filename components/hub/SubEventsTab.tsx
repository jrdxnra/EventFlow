'use client';

import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { useState } from 'react';

import { useNotifications } from '@/contexts/NotificationContext';
import {
  createDefaultFdobSubEvents,
  SUB_EVENT_KINDS,
  SUB_EVENT_PHASES,
  SubEvent,
  SubEventClassSlot,
  SubEventKind,
  SubEventPhase,
  SubEventStatus,
} from '@/lib/subevents-utils';
import { EventData } from '@/lib/types';

interface SubEventsTabProps {
  event: EventData;
  subEvents: SubEvent[];
  onChange: (items: SubEvent[]) => void;
}

const EMPTY_FORM = {
  phase: 'pre-launch' as SubEventPhase,
  kind: 'literal-walkthrough' as SubEventKind,
  title: '',
  date: '',
  endDate: '',
  timeWindow: '',
  location: '',
  lead: '',
  notes: '',
};

export default function SubEventsTab({ event, subEvents, onChange }: SubEventsTabProps) {
  const { confirmDialog, notify } = useNotifications();
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [addingSlotFor, setAddingSlotFor] = useState<string | null>(null);
  const [newSlot, setNewSlot] = useState({ day: '', time: '', className: '', instructor: '' });

  const handleLoadStarter = async () => {
    if (subEvents.length > 0) {
      const confirmed = await confirmDialog({
        title: 'Load FDOB Starter Schedule?',
        message: `Replace the current ${subEvents.length} mini-events with the FDOB Starter Schedule (Pre-FDOB Walkthrough, Space Testing w/ Class Schedule, FDOB Week, and Post-FDOB)?`,
        confirmLabel: 'Replace Schedule',
        cancelLabel: 'Cancel',
        variant: 'warning',
      });
      if (!confirmed) return;
    }
    onChange(createDefaultFdobSubEvents(event));
    notify('FDOB starter schedule loaded. Remember to click Save.', { type: 'success' });
  };

  const handleAddSubEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const item: SubEvent = {
      id: `sub-${Date.now()}`,
      phase: form.phase,
      kind: form.kind,
      title: form.title.trim(),
      date: form.date,
      ...(form.endDate ? { endDate: form.endDate } : {}),
      timeWindow: form.timeWindow.trim() || 'TBD',
      location: form.location.trim() || event.location || 'TBD',
      lead: form.lead.trim() || event.pointOfContact?.name || 'TBD',
      status: 'planned',
      notes: form.notes.trim(),
      ...(form.kind === 'walkthrough-classes' || form.kind === 'class-session'
        ? { classSchedule: [] }
        : {}),
    };
    onChange([...subEvents, item]);
    setForm(EMPTY_FORM);
    setShowAddForm(false);
  };

  const cycleStatus = (id: string) => {
    const order: SubEventStatus[] = ['planned', 'confirmed', 'completed'];
    onChange(
      subEvents.map((item) => {
        if (item.id !== id) return item;
        const next = order[(order.indexOf(item.status) + 1) % order.length] || 'planned';
        return { ...item, status: next };
      })
    );
  };

  const removeSubEvent = (id: string) => {
    onChange(subEvents.filter((item) => item.id !== id));
  };

  const handleAddClassSlot = (subEventId: string) => {
    if (!newSlot.className.trim()) return;
    const slot: SubEventClassSlot = {
      id: `cs-${Date.now()}`,
      day: newSlot.day.trim() || 'TBD',
      time: newSlot.time.trim() || 'TBD',
      className: newSlot.className.trim(),
      instructor: newSlot.instructor.trim() || 'TBD',
    };
    onChange(
      subEvents.map((item) =>
        item.id === subEventId
          ? { ...item, classSchedule: [...(item.classSchedule || []), slot] }
          : item
      )
    );
    setNewSlot({ day: '', time: '', className: '', instructor: '' });
    setAddingSlotFor(null);
  };

  const removeClassSlot = (subEventId: string, slotId: string) => {
    onChange(
      subEvents.map((item) =>
        item.id === subEventId
          ? {
              ...item,
              classSchedule: (item.classSchedule || []).filter((s) => s.id !== slotId),
            }
          : item
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Mini-Events &amp; Launch Phases
          </h2>
          <p className="text-sm text-gray-600">
            Schedule walkthroughs (literal site punchlists or space testing with a full class
            schedule), FDOB week tabling/sessions, and post-launch follow-ups.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLoadStarter}
            className="inline-flex items-center space-x-1.5 px-3 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg"
          >
            <Sparkles className="h-4 w-4" />
            <span>Load FDOB Starter Schedule</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center space-x-1.5 px-3 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg"
          >
            <Plus className="h-4 w-4" />
            <span>Add Mini-Event</span>
          </button>
        </div>
      </div>

      {/* Add Mini-Event Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubEvent}
          className="bg-blue-50/60 border border-blue-200 rounded-lg p-4 space-y-3"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Phase</label>
              <select
                value={form.phase}
                onChange={(e) => setForm({ ...form, phase: e.target.value as SubEventPhase })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
              >
                {SUB_EVENT_PHASES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Mini-Event Type
              </label>
              <select
                value={form.kind}
                onChange={(e) => setForm({ ...form, kind: e.target.value as SubEventKind })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
              >
                {SUB_EVENT_KINDS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Title *</label>
              <input
                type="text"
                required
                placeholder="e.g., Space Testing Walkthrough, Thursday Patio Party"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                End Date (Optional)
              </label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Time Window</label>
              <input
                type="text"
                placeholder="e.g., 11:00 AM – 2:00 PM"
                value={form.timeWindow}
                onChange={(e) => setForm({ ...form, timeWindow: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Lead / Coaches</label>
              <input
                type="text"
                placeholder="e.g., Jordan / Stirling"
                value={form.lead}
                onChange={(e) => setForm({ ...form, lead: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Location (defaults to event location)"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
            />
            <input
              type="text"
              placeholder="Notes (punchlist items, giveaways, class format...)"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-sm font-medium bg-primary-600 text-white rounded-md hover:bg-primary-700"
            >
              Add Mini-Event
            </button>
          </div>
        </form>
      )}

      {/* Three Phases */}
      {SUB_EVENT_PHASES.map((phase) => {
        const phaseItems = subEvents
          .filter((item) => item.phase === phase.id)
          .sort((a, b) => (a.date || '').localeCompare(b.date || ''));

        return (
          <div key={phase.id} className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  {phase.label}{' '}
                  <span className="ml-1.5 text-xs font-normal text-gray-500">
                    ({phaseItems.length})
                  </span>
                </h3>
                <p className="text-xs text-gray-500">{phase.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setForm({ ...EMPTY_FORM, phase: phase.id });
                  setShowAddForm(true);
                }}
                className="text-xs font-medium text-primary-600 hover:text-primary-700 inline-flex items-center space-x-1"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add here</span>
              </button>
            </div>

            <div className="divide-y divide-gray-200 bg-white">
              {phaseItems.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-gray-400">
                  No mini-events scheduled in this phase yet.
                </div>
              ) : (
                phaseItems.map((item) => {
                  const kindMeta = SUB_EVENT_KINDS.find((k) => k.value === item.kind);
                  const supportsClasses =
                    kindMeta?.supportsClassSchedule || (item.classSchedule && item.classSchedule.length > 0);

                  return (
                    <div key={item.id} className="p-4 space-y-3 hover:bg-gray-50/60">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                                kindMeta?.badgeClass || 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {kindMeta?.label || item.kind}
                            </span>
                            <h4 className="font-semibold text-sm text-gray-900">{item.title}</h4>
                            <button
                              type="button"
                              onClick={() => cycleStatus(item.id)}
                              title="Click to cycle status"
                              className={`inline-flex items-center space-x-1 px-2 py-0.5 text-xs font-medium rounded-full border ${
                                item.status === 'completed'
                                  ? 'bg-green-100 text-green-800 border-green-300'
                                  : item.status === 'confirmed'
                                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                                    : 'bg-gray-100 text-gray-700 border-gray-300'
                              }`}
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              <span className="capitalize">{item.status}</span>
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                            <span className="inline-flex items-center space-x-1">
                              <Calendar className="h-3.5 w-3.5 text-gray-400" />
                              <span>
                                {item.date || 'Date TBD'}
                                {item.endDate ? ` → ${item.endDate}` : ''}
                              </span>
                            </span>
                            <span className="inline-flex items-center space-x-1">
                              <Clock className="h-3.5 w-3.5 text-gray-400" />
                              <span>{item.timeWindow}</span>
                            </span>
                            <span className="inline-flex items-center space-x-1">
                              <MapPin className="h-3.5 w-3.5 text-gray-400" />
                              <span>{item.location}</span>
                            </span>
                            <span className="inline-flex items-center space-x-1">
                              <User className="h-3.5 w-3.5 text-gray-400" />
                              <span>{item.lead}</span>
                            </span>
                          </div>

                          {item.notes && (
                            <p className="text-xs text-gray-600 pt-0.5">{item.notes}</p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => removeSubEvent(item.id)}
                          className="text-gray-400 hover:text-red-600 p-1"
                          title="Delete mini-event"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Attached Class Schedule (for Walkthrough w/ Class Schedule or Class / Micro-Session) */}
                      {supportsClasses && (
                        <div className="bg-indigo-50/50 border border-indigo-100 rounded-lg p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-indigo-900">
                              Class / Session Schedule ({item.classSchedule?.length || 0})
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setAddingSlotFor(addingSlotFor === item.id ? null : item.id)
                              }
                              className="text-xs font-medium text-indigo-700 hover:text-indigo-900 inline-flex items-center space-x-1"
                            >
                              <Plus className="h-3 w-3" />
                              <span>Add Class Slot</span>
                            </button>
                          </div>

                          {addingSlotFor === item.id && (
                            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-1">
                              <input
                                type="text"
                                placeholder="Day (e.g., Mon/Wed)"
                                value={newSlot.day}
                                onChange={(e) => setNewSlot({ ...newSlot, day: e.target.value })}
                                className="px-2 py-1 text-xs border rounded bg-white"
                              />
                              <input
                                type="text"
                                placeholder="Time (e.g., 8:35 AM)"
                                value={newSlot.time}
                                onChange={(e) => setNewSlot({ ...newSlot, time: e.target.value })}
                                className="px-2 py-1 text-xs border rounded bg-white"
                              />
                              <input
                                type="text"
                                placeholder="Class Name *"
                                value={newSlot.className}
                                onChange={(e) =>
                                  setNewSlot({ ...newSlot, className: e.target.value })
                                }
                                className="px-2 py-1 text-xs border rounded bg-white"
                              />
                              <input
                                type="text"
                                placeholder="Instructor"
                                value={newSlot.instructor}
                                onChange={(e) =>
                                  setNewSlot({ ...newSlot, instructor: e.target.value })
                                }
                                className="px-2 py-1 text-xs border rounded bg-white"
                              />
                              <button
                                type="button"
                                onClick={() => handleAddClassSlot(item.id)}
                                className="px-2.5 py-1 text-xs font-medium bg-indigo-600 text-white rounded hover:bg-indigo-700"
                              >
                                Save Slot
                              </button>
                            </div>
                          )}

                          {item.classSchedule && item.classSchedule.length > 0 ? (
                            <div className="divide-y divide-indigo-100 bg-white rounded border border-indigo-100">
                              {item.classSchedule.map((slot) => (
                                <div
                                  key={slot.id}
                                  className="flex items-center justify-between px-3 py-1.5 text-xs"
                                >
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                                    <span className="font-semibold text-indigo-800 min-w-[72px]">
                                      {slot.day}
                                    </span>
                                    <span className="text-gray-600 min-w-[68px]">{slot.time}</span>
                                    <span className="font-medium text-gray-900">
                                      {slot.className}
                                    </span>
                                    <span className="text-gray-500">• {slot.instructor}</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => removeClassSlot(item.id, slot.id)}
                                    className="text-gray-400 hover:text-red-600 ml-2"
                                    title="Remove class slot"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-indigo-700/70">
                              No class slots added yet — click &ldquo;Add Class Slot&rdquo; to build
                              the schedule for this walkthrough/week.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
