'use client';

import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';

import ModalHeader from '@/components/ModalHeader';
import { useNotifications } from '@/contexts/NotificationContext';
import { TASK_CATEGORIES, TASK_PRIORITIES, TASK_STATUSES } from '@/lib/event-constants';
import { getSuggestedAssignee, TeamMember } from '@/lib/role-utils';
import { Coach, TimelineItem } from '@/lib/types';

interface TimelineItemModalProps {
  item: TimelineItem | null;
  eventId: string;
  isOpen: boolean;
  coaches: Coach[];
  teamMembers: TeamMember[];
  onChange: (updated: TimelineItem) => void;
  onSave: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export default function TimelineItemModal({
  item,
  eventId,
  isOpen,
  coaches,
  teamMembers,
  onChange,
  onSave,
  onDelete,
  onClose,
}: TimelineItemModalProps) {
  const { confirmDialog } = useNotifications();
  const initialSnapshotRef = useRef<string | null>(null);
  const trackedItemIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (isOpen && item) {
      if (trackedItemIdRef.current !== item.id) {
        trackedItemIdRef.current = item.id;
        initialSnapshotRef.current = JSON.stringify(item);
      }
    } else if (!isOpen) {
      trackedItemIdRef.current = null;
      initialSnapshotRef.current = null;
    }
  }, [isOpen, item]);

  const hasUnsavedChanges =
    Boolean(isOpen && item && initialSnapshotRef.current) &&
    JSON.stringify(item) !== initialSnapshotRef.current;

  const handleRequestClose = async () => {
    if (hasUnsavedChanges) {
      const confirmed = await confirmDialog({
        title: 'Discard unsaved changes?',
        message: 'You have unsaved edits to this timeline task. Closing now will discard them.',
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

  if (!isOpen || !item) return null;

  const suggestedAssignee = getSuggestedAssignee(teamMembers, item.category || '');
  const otherCoaches = coaches.filter(
    (coach) => !suggestedAssignee || coach.name !== suggestedAssignee.name
  );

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
          title="📋 Timeline Task Details"
          subtitle={
            hasUnsavedChanges
              ? 'You have unsaved changes — click Save before closing'
              : 'Edit this individual timeline task'
          }
          eventId={eventId}
          onDelete={onDelete}
          onSave={onSave}
          onClose={handleRequestClose}
          deleteLabel="Delete"
          deleteTitle="Delete Task"
        />

        <div className="p-8 space-y-8">
          {/* Task Title and Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
              <input
                type="text"
                value={item.title}
                onChange={(e) => onChange({ ...item, title: e.target.value })}
                className="form-input w-full text-lg font-semibold"
                placeholder="Task title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={item.category}
                onChange={(e) =>
                  onChange({ ...item, category: e.target.value as TimelineItem['category'] })
                }
                className="form-input w-full"
              >
                {TASK_CATEGORIES.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Due Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input
                type="date"
                value={item.dueDate}
                onChange={(e) => onChange({ ...item, dueDate: e.target.value })}
                className="form-input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Time</label>
              <input
                type="time"
                value={item.dueTime}
                onChange={(e) => onChange({ ...item, dueTime: e.target.value })}
                className="form-input w-full"
              />
            </div>
          </div>

          {/* Task Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Task Description</label>
            <textarea
              value={item.description}
              onChange={(e) => onChange({ ...item, description: e.target.value })}
              className="form-input w-full h-24"
              placeholder="Describe what needs to be done for this task..."
            />
          </div>

          {/* Priority and Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                value={item.priority}
                onChange={(e) =>
                  onChange({ ...item, priority: e.target.value as TimelineItem['priority'] })
                }
                className="form-input w-full"
              >
                {TASK_PRIORITIES.map((priority) => (
                  <option key={priority.value} value={priority.value}>
                    {priority.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={item.status}
                onChange={(e) =>
                  onChange({ ...item, status: e.target.value as TimelineItem['status'] })
                }
                className="form-input w-full"
              >
                {TASK_STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Assigned To */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Assigned To
              {suggestedAssignee && !item.assignedTo ? (
                <span className="text-xs text-blue-600 ml-1">
                  (Suggested: {suggestedAssignee.name})
                </span>
              ) : null}
            </label>
            <select
              value={item.assignedTo || ''}
              onChange={(e) => onChange({ ...item, assignedTo: e.target.value })}
              className="form-input w-full"
            >
              <option value="">Select who is responsible for this task</option>
              {suggestedAssignee && (
                <option key={`suggested-${suggestedAssignee.name}`} value={suggestedAssignee.name}>
                  {suggestedAssignee.name} (Suggested for {item.category || 'this task'})
                </option>
              )}
              {otherCoaches.map((coach) => (
                <option key={coach.id} value={coach.name}>
                  {coach.name}
                </option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              value={item.notes || ''}
              onChange={(e) => onChange({ ...item, notes: e.target.value })}
              className="form-input w-full h-20"
              placeholder="Additional notes for this task..."
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
