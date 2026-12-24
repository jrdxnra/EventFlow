'use client';

import { motion } from 'framer-motion';
import { Clock, Edit3, MapPin, Plus, Save, Trash2, User } from 'lucide-react';
import { useState } from 'react';

import ModalButton from '@/components/ModalButton';
import { DayOfSchedule } from '@/lib/logistics-utils';
import { Coach } from '@/lib/types';

interface ScheduleTabProps {
  schedule: DayOfSchedule[];
  coaches: Coach[];
  onAddItem: (item: DayOfSchedule) => void;
  onUpdateItem: (item: DayOfSchedule) => void;
  onRemoveItem: (id: string) => void;
}

const EMPTY_ITEM = {
  time: '07:00',
  activity: '',
  location: '',
  responsible: '',
  notes: '',
};

export default function ScheduleTab({
  schedule,
  coaches,
  onAddItem,
  onUpdateItem,
  onRemoveItem,
}: ScheduleTabProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState(EMPTY_ITEM);
  const [editingItem, setEditingItem] = useState<DayOfSchedule | null>(null);

  const handleAdd = () => {
    if (!newItem.time || !newItem.activity) return;
    onAddItem({ id: Date.now().toString(), ...newItem });
    setNewItem(EMPTY_ITEM);
    setShowAddModal(false);
  };

  const handleSaveEdit = () => {
    if (!editingItem) return;
    onUpdateItem(editingItem);
    setEditingItem(null);
  };

  const sortedSchedule = [...schedule].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Day-of Schedule</h2>
        <ModalButton
          variant="save"
          onClick={() => setShowAddModal(true)}
          icon={<Plus className="h-4 w-4" />}
        >
          Add Schedule Item
        </ModalButton>
      </div>

      {/* Add Schedule Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add Schedule Item</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                <input
                  type="time"
                  value={newItem.time}
                  onChange={(e) => setNewItem({ ...newItem, time: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Activity</label>
                <input
                  type="text"
                  value={newItem.activity}
                  onChange={(e) => setNewItem({ ...newItem, activity: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  value={newItem.location}
                  onChange={(e) => setNewItem({ ...newItem, location: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Responsible Person
                </label>
                <select
                  value={newItem.responsible}
                  onChange={(e) => setNewItem({ ...newItem, responsible: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select responsible person</option>
                  {coaches.map((coach) => (
                    <option key={coach.id} value={coach.name}>
                      {coach.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={newItem.notes}
                  onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <ModalButton
                variant="save"
                onClick={handleAdd}
                icon={<Plus className="h-4 w-4" />}
              >
                Add Item
              </ModalButton>
            </div>
          </div>
        </div>
      )}

      {/* Edit Schedule Item Modal */}
      {editingItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edit Schedule Item</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                <input
                  type="time"
                  value={editingItem.time}
                  onChange={(e) => setEditingItem({ ...editingItem, time: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Activity</label>
                <input
                  type="text"
                  value={editingItem.activity}
                  onChange={(e) => setEditingItem({ ...editingItem, activity: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  value={editingItem.location}
                  onChange={(e) => setEditingItem({ ...editingItem, location: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Responsible Person
                </label>
                <select
                  value={editingItem.responsible}
                  onChange={(e) => setEditingItem({ ...editingItem, responsible: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select responsible person</option>
                  {coaches.map((coach) => (
                    <option key={coach.id} value={coach.name}>
                      {coach.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={editingItem.notes}
                  onChange={(e) => setEditingItem({ ...editingItem, notes: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <ModalButton
                variant="save"
                onClick={handleSaveEdit}
                icon={<Save className="h-4 w-4" />}
              >
                Update Item
              </ModalButton>
            </div>
          </div>
        </div>
      )}

      {/* Schedule List */}
      <div className="space-y-4">
        {sortedSchedule.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="border rounded-lg p-4"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-5 w-5 text-primary-600" />
                    <span className="font-medium text-gray-900">{item.time}</span>
                  </div>
                  <h3 className="font-medium text-gray-900">{item.activity}</h3>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                  <div className="flex items-center space-x-1">
                    <MapPin className="h-4 w-4" />
                    <span>{item.location}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <User className="h-4 w-4" />
                    <span>{item.responsible}</span>
                  </div>
                </div>
                {item.notes && <p className="text-sm text-gray-600">{item.notes}</p>}
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setEditingItem(item)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onRemoveItem(item.id)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
