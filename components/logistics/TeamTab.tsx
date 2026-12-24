'use client';

import { motion } from 'framer-motion';
import { Clock, Edit3, Mail, Phone, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { ARRIVAL_TIME_OPTIONS, TEAM_ROLES } from '@/lib/event-constants';
import {
  getArrivalTimeDropdownValue,
  getArrivalTimeLabel,
  getDefaultArrivalTime,
  LogisticsTeamMember,
} from '@/lib/logistics-utils';
import { Coach } from '@/lib/types';

interface TeamTabProps {
  teamMembers: LogisticsTeamMember[];
  coaches: Coach[];
  onAddMember: (member: LogisticsTeamMember) => Promise<void> | void;
  onUpdateMember: (member: LogisticsTeamMember) => void;
  onRemoveMember: (id: string) => void;
}

const EMPTY_MEMBER = {
  name: '',
  email: '',
  phone: '',
  role: '',
  arrivalTime: -60 as number | 'custom',
  customArrivalTime: '',
  responsibilities: [''],
};

export default function TeamTab({
  teamMembers,
  coaches,
  onAddMember,
  onUpdateMember,
  onRemoveMember,
}: TeamTabProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMember, setNewMember] = useState(EMPTY_MEMBER);
  const [editingMember, setEditingMember] = useState<LogisticsTeamMember | null>(null);

  const handleAdd = async () => {
    if (!newMember.name || !newMember.role) return;
    const member: LogisticsTeamMember = {
      id: Date.now().toString(),
      ...newMember,
      responsibilities: newMember.responsibilities.filter((r) => r.trim() !== ''),
    };
    setNewMember(EMPTY_MEMBER);
    setShowAddModal(false);
    await onAddMember(member);
  };

  const handleSaveEdit = () => {
    if (!editingMember) return;
    onUpdateMember(editingMember);
    setEditingMember(null);
  };

  const cycleStatus = (member: LogisticsTeamMember) => {
    const order: Array<'pending' | 'confirmed' | 'declined'> = ['pending', 'confirmed', 'declined'];
    const currentIdx = order.indexOf(member.status || 'pending');
    const nextStatus = order[(currentIdx + 1) % order.length] || 'pending';
    onUpdateMember({ ...member, status: nextStatus });
  };

  const assignedMembers = teamMembers.filter((m) => m.name !== 'Unassigned');
  const confirmedCount = assignedMembers.filter((m) => m.status === 'confirmed').length;

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Team Roles &amp; Responsibilities</h2>
          <p className="text-sm text-gray-600">
            {assignedMembers.length}/{teamMembers.length} slots assigned •{' '}
            <span className="text-green-700 font-medium">{confirmedCount} confirmed</span>
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Team Member</span>
        </button>
      </div>

      {/* Add Team Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add Team Member</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Team Member</label>
                <select
                  value={newMember.name}
                  onChange={(e) => {
                    const selectedCoach = coaches.find((coach) => coach.name === e.target.value);
                    if (selectedCoach) {
                      setNewMember({
                        ...newMember,
                        name: selectedCoach.name,
                        email: selectedCoach.email,
                        phone: selectedCoach.phone,
                      });
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select a team member</option>
                  {coaches.map((coach) => (
                    <option key={coach.id} value={coach.name}>
                      {coach.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select
                  value={newMember.role}
                  onChange={(e) => {
                    const selectedRole = e.target.value;
                    setNewMember({
                      ...newMember,
                      role: selectedRole,
                      arrivalTime: getDefaultArrivalTime(selectedRole),
                    });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select a role</option>
                  {TEAM_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Arrival Time
                  {newMember.role && newMember.arrivalTime !== -60 && (
                    <span className="text-xs text-blue-600 ml-2">
                      (Auto-set for {newMember.role})
                    </span>
                  )}
                </label>
                <select
                  value={newMember.arrivalTime === 'custom' ? 'custom' : newMember.arrivalTime.toString()}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === 'custom') {
                      setNewMember({ ...newMember, arrivalTime: 'custom' });
                    } else if (value !== '') {
                      setNewMember({ ...newMember, arrivalTime: parseInt(value, 10) });
                    }
                  }}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    newMember.role && newMember.arrivalTime !== -60
                      ? 'border-blue-300 bg-blue-50'
                      : 'border-gray-300'
                  }`}
                >
                  <option value="">Select arrival time</option>
                  {ARRIVAL_TIME_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {newMember.arrivalTime === 'custom' && (
                  <input
                    type="text"
                    placeholder="Enter custom time (e.g., 15 minutes before)"
                    value={newMember.customArrivalTime}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 mt-2"
                    onChange={(e) =>
                      setNewMember({ ...newMember, customArrivalTime: e.target.value })
                    }
                  />
                )}
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Add Member
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Team Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              {editingMember.name === 'Unassigned' ? 'Assign Team Member' : 'Edit Team Member'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Assign Team Member *
                </label>
                <select
                  value={editingMember.name}
                  onChange={(e) => {
                    const selectedCoach = coaches.find((coach) => coach.name === e.target.value);
                    if (selectedCoach) {
                      setEditingMember({
                        ...editingMember,
                        name: selectedCoach.name,
                        email: selectedCoach.email,
                        phone: selectedCoach.phone,
                        arrivalTime: getDefaultArrivalTime(editingMember.role),
                      });
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select team member</option>
                  {coaches.map((coach) => (
                    <option key={coach.id} value={coach.name}>
                      {coach.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <input
                  type="text"
                  value={editingMember.role}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Arrival Time
                  {editingMember.role &&
                    editingMember.arrivalTime !== -60 &&
                    editingMember.arrivalTime !== 'custom' && (
                      <span className="text-xs text-blue-600 ml-2">
                        (Auto-set for {editingMember.role})
                      </span>
                    )}
                </label>
                <select
                  value={getArrivalTimeDropdownValue(editingMember.arrivalTime)}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === 'custom') {
                      setEditingMember({ ...editingMember, arrivalTime: 'custom' });
                    } else if (value !== '') {
                      setEditingMember({ ...editingMember, arrivalTime: parseInt(value, 10) });
                    }
                  }}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                    editingMember.role &&
                    editingMember.arrivalTime !== -60 &&
                    editingMember.arrivalTime !== 'custom'
                      ? 'border-blue-300 bg-blue-50'
                      : 'border-gray-300'
                  }`}
                >
                  <option value="">Select arrival time</option>
                  {ARRIVAL_TIME_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {editingMember.arrivalTime === 'custom' && (
                  <input
                    type="text"
                    placeholder="Enter custom time (e.g., 15 minutes before)"
                    value={editingMember.customArrivalTime || ''}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 mt-2"
                    onChange={(e) =>
                      setEditingMember({ ...editingMember, customArrivalTime: e.target.value })
                    }
                  />
                )}
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditingMember(null)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                {editingMember.name === 'Unassigned' ? 'Assign Member' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Team Members List */}
      <div className="space-y-4">
        {teamMembers.map((member) => {
          const isUnassigned = member.name === 'Unassigned';
          return (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="border rounded-lg p-4 relative"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="font-medium text-gray-900">
                      {isUnassigned ? '⚠️ Unassigned' : member.name}
                    </h3>
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        isUnassigned
                          ? 'bg-yellow-100 text-yellow-800 border border-yellow-300'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {member.role}
                    </span>
                    {isUnassigned ? (
                      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                        Needs Assignment
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => cycleStatus(member)}
                        title="Click to toggle confirmation status (Pending → Confirmed → Declined)"
                        className={`px-2.5 py-0.5 text-xs font-medium rounded-full border transition-colors ${
                          member.status === 'confirmed'
                            ? 'bg-green-100 text-green-800 border-green-300 hover:bg-green-200'
                            : member.status === 'declined'
                              ? 'bg-red-100 text-red-800 border-red-300 hover:bg-red-200'
                              : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                        }`}
                      >
                        {member.status === 'confirmed'
                          ? '✓ Confirmed'
                          : member.status === 'declined'
                            ? '✗ Needs Coverage'
                            : '⏳ Pending'}
                      </button>
                    )}
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                    {!isUnassigned && (
                      <>
                        <div className="flex items-center space-x-1">
                          <Mail className="h-4 w-4" />
                          <span>{member.email}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Phone className="h-4 w-4" />
                          <span>{member.phone}</span>
                        </div>
                      </>
                    )}
                    <div className="flex items-center space-x-1">
                      <Clock className="h-4 w-4" />
                      <span>
                        Arrive: {getArrivalTimeLabel(member.arrivalTime, member.customArrivalTime)}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">
                      <strong>Responsibilities:</strong> {member.responsibilities.join(', ')}
                    </p>
                  </div>
                  {isUnassigned && (
                    <div className="mt-2 p-2 bg-yellow-50 rounded border-l-4 border-yellow-400">
                      <p className="text-sm text-yellow-800">
                        <strong>Action needed:</strong> This role must be assigned to someone before
                        the event.
                      </p>
                    </div>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setEditingMember(member)}
                    className="text-blue-600 hover:text-blue-800"
                    title={isUnassigned ? 'Assign this role' : 'Edit team member'}
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onRemoveMember(member.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
