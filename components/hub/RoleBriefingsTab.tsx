'use client';

import { Check, Copy, Mail, UserCheck } from 'lucide-react';
import { useMemo, useState } from 'react';

import { PlanningChecklistItem } from '@/lib/checklist-utils';
import {
  DayOfSchedule,
  getArrivalTimeLabel,
  LogisticsTeamMember,
} from '@/lib/logistics-utils';
import { EventData } from '@/lib/types';

interface RoleBriefingsTabProps {
  event: EventData;
  checklist: PlanningChecklistItem[];
  teamMembers: LogisticsTeamMember[];
  schedule: DayOfSchedule[];
}

export default function RoleBriefingsTab({
  event,
  checklist,
  teamMembers,
  schedule,
}: RoleBriefingsTabProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Collect every unique person across both Planning Checklist owners and Day-Of Team Members
  const people = useMemo(() => {
    const names = new Set<string>();

    teamMembers.forEach((m) => {
      if (m.name && m.name !== 'Unassigned') names.add(m.name.trim());
    });

    checklist.forEach((item) => {
      item.personInCharge
        .split(/[/,&]+/)
        .map((n) => n.trim())
        .filter(Boolean)
        .forEach((n) => names.add(n));
    });

    return Array.from(names).sort();
  }, [checklist, teamMembers]);

  const buildPersonBrief = (personName: string) => {
    const lower = personName.toLowerCase();

    const ownedTasks = checklist.filter((item) =>
      item.personInCharge
        .toLowerCase()
        .split(/[/,&]+/)
        .some((owner) => owner.trim() === lower || owner.trim().includes(lower))
    );

    const dayOfRoles = teamMembers.filter(
      (m) => m.name.trim().toLowerCase() === lower
    );

    const scheduleItems = schedule.filter((s) =>
      s.responsible.toLowerCase().includes(lower)
    );

    const email = dayOfRoles.find((m) => m.email)?.email || '';

    const taskSection =
      ownedTasks.length > 0
        ? ownedTasks
            .map((t) => {
              const tag =
                t.status === 'completed'
                  ? '[Completed]'
                  : t.status === 'in-progress'
                    ? '[In Progress]'
                    : '[Not Started]';
              return `  • ${t.task} ${tag}\n    - Role: ${t.roleDefinition || 'See event brief'}${
                t.notes ? `\n    - Notes/Links: ${t.notes}` : ''
              }`;
            })
            .join('\n')
        : '  • No pre-event checklist tasks assigned.';

    const roleSection =
      dayOfRoles.length > 0
        ? dayOfRoles
            .map(
              (r) =>
                `  • ${r.role} (Arrive: ${getArrivalTimeLabel(r.arrivalTime, r.customArrivalTime)})\n    - ${r.responsibilities.join('\n    - ')}`
            )
            .join('\n')
        : '  • No day-of station role assigned yet.';

    const scheduleSection =
      scheduleItems.length > 0
        ? scheduleItems
            .map((s) => `  • ${s.time} — ${s.activity} (${s.location})`)
            .join('\n')
        : '';

    const subject = `${event.name} — Role Briefing for ${personName}`;
    const body = `Hi ${personName},

Here is your role briefing for ${event.name} (${event.date || 'Date TBD'}, ${event.time || 'TBD'}–${event.eventEndTime || 'TBD'} at ${event.location || 'Location TBD'}):

Pre-Event Responsibilities
${taskSection}

Day-Of Station & Arrival
${roleSection}${scheduleSection ? `\n\nYour Schedule Checkpoints\n${scheduleSection}` : ''}

Please reply to confirm you're good to go or flag any blockers!

Best,
${event.pointOfContact?.name || 'Event Lead'}`;

    return {
      personName,
      email,
      ownedTasks,
      dayOfRoles,
      subject,
      body,
    };
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch (error) {
      console.error('Failed to copy briefing:', error);
    }
  };

  if (people.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed rounded-lg text-gray-500">
        <UserCheck className="h-10 w-10 mx-auto mb-3 text-gray-300" />
        <p className="font-medium text-gray-700 mb-1">No owners or coaches assigned yet</p>
        <p className="text-sm">
          Assign people in the <strong>Planning Checklist</strong> or <strong>Team &amp; Stations</strong> tab
          (or import your committee CSV) to automatically generate personalized role briefings here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Deterministic Role Briefings</h2>
        <p className="text-sm text-gray-600">
          Automatically compiled from each person&apos;s Planning Checklist tasks, Role Definitions,
          Day-Of Station, and arrival time — ready to copy or email.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {people.map((person) => {
          const brief = buildPersonBrief(person);
          const isCopied = copiedKey === person;
          const mailto = `mailto:${encodeURIComponent(brief.email)}?subject=${encodeURIComponent(
            brief.subject
          )}&body=${encodeURIComponent(brief.body)}`;

          return (
            <div
              key={person}
              className="border border-gray-200 rounded-lg p-4 bg-white flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{person}</h3>
                    <p className="text-xs text-gray-500">
                      {brief.ownedTasks.length} checklist task
                      {brief.ownedTasks.length === 1 ? '' : 's'} • {brief.dayOfRoles.length} day-of
                      role{brief.dayOfRoles.length === 1 ? '' : 's'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <a
                      href={mailto}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 px-2.5 py-1 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded"
                      title="Open briefing in email client (new tab)"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Email</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(person, `Subject: ${brief.subject}\n\n${brief.body}`)}
                      className="inline-flex items-center space-x-1 px-2.5 py-1 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded"
                    >
                      {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{isCopied ? 'Copied' : 'Copy Brief'}</span>
                    </button>
                  </div>
                </div>

                {brief.ownedTasks.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                      Checklist Ownership
                    </p>
                    <ul className="space-y-1 text-xs text-gray-700">
                      {brief.ownedTasks.map((t) => (
                        <li key={t.id} className="flex items-center justify-between gap-2">
                          <span className="truncate">• {t.task}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-medium flex-shrink-0 ${
                              t.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : t.status === 'in-progress'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {t.status === 'completed'
                              ? 'Done'
                              : t.status === 'in-progress'
                                ? 'In Progress'
                                : 'Not Started'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {brief.dayOfRoles.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                      Day-Of Station
                    </p>
                    <ul className="space-y-1 text-xs text-gray-700">
                      {brief.dayOfRoles.map((r) => (
                        <li key={r.id}>
                          • <strong>{r.role}</strong> — Arrive{' '}
                          {getArrivalTimeLabel(r.arrivalTime, r.customArrivalTime)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
