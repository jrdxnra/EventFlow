'use client';

import { motion } from 'framer-motion';
import { Clock, Edit3, MapPin, Plus, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';

import ModalButton from '@/components/ModalButton';
import { EventActivity } from '@/lib/logistics-utils';
import { Coach } from '@/lib/types';

interface ActivitiesTabProps {
  activities: EventActivity[];
  coaches: Coach[];
  onAddActivity: (activity: EventActivity) => void;
  onUpdateActivity: (activity: EventActivity) => void;
  onRemoveActivity: (id: string) => void;
}

const EMPTY_ACTIVITY = {
  name: '',
  description: '',
  startTime: '',
  endTime: '',
  leader: '',
  location: '',
  materials: [''],
};

export default function ActivitiesTab({
  activities,
  coaches,
  onAddActivity,
  onUpdateActivity,
  onRemoveActivity,
}: ActivitiesTabProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newActivity, setNewActivity] = useState(EMPTY_ACTIVITY);
  const [editingActivity, setEditingActivity] = useState<EventActivity | null>(null);

  const handleAdd = () => {
    if (!newActivity.name || !newActivity.startTime) return;
    onAddActivity({
      id: Date.now().toString(),
      ...newActivity,
      materials: newActivity.materials.filter((m) => m.trim() !== ''),
    });
    setNewActivity(EMPTY_ACTIVITY);
    setShowAddModal(false);
  };

  const handleSaveEdit = () => {
    if (!editingActivity) return;
    onUpdateActivity({
      ...editingActivity,
      materials: editingActivity.materials.filter((m) => m.trim() !== ''),
    });
    setEditingActivity(null);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Event Activities</h2>
        <ModalButton
          variant="save"
          onClick={() => setShowAddModal(true)}
          icon={<Plus className="h-4 w-4" />}
        >
          Add Activity
        </ModalButton>
      </div>

      {/* Add Activity Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add Event Activity</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Activity Name
                </label>
                <input
                  type="text"
                  value={newActivity.name}
                  onChange={(e) => setNewActivity({ ...newActivity, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newActivity.description}
                  onChange={(e) => setNewActivity({ ...newActivity, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <input
                    type="text"
                    value={newActivity.startTime}
                    onChange={(e) => setNewActivity({ ...newActivity, startTime: e.target.value })}
                    placeholder="e.g., 2 hours before"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <input
                    type="text"
                    value={newActivity.endTime}
                    onChange={(e) => setNewActivity({ ...newActivity, endTime: e.target.value })}
                    placeholder="e.g., 30 minutes before"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Activity Leader
                </label>
                <select
                  value={newActivity.leader}
                  onChange={(e) => setNewActivity({ ...newActivity, leader: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select activity leader</option>
                  {coaches.map((coach) => (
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
                  value={newActivity.location}
                  onChange={(e) => setNewActivity({ ...newActivity, location: e.target.value })}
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
                Add Activity
              </ModalButton>
            </div>
          </div>
        </div>
      )}

      {/* Edit Activity Modal */}
      {editingActivity && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Edit Activity</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Activity Name
                </label>
                <input
                  type="text"
                  value={editingActivity.name}
                  onChange={(e) =>
                    setEditingActivity({ ...editingActivity, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={editingActivity.description}
                  onChange={(e) =>
                    setEditingActivity({ ...editingActivity, description: e.target.value })
                  }
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <input
                    type="text"
                    value={editingActivity.startTime}
                    onChange={(e) =>
                      setEditingActivity({ ...editingActivity, startTime: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <input
                    type="text"
                    value={editingActivity.endTime}
                    onChange={(e) =>
                      setEditingActivity({ ...editingActivity, endTime: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Activity Leader
                </label>
                <select
                  value={editingActivity.leader}
                  onChange={(e) =>
                    setEditingActivity({ ...editingActivity, leader: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select activity leader</option>
                  {coaches.map((coach) => (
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
                  value={editingActivity.location}
                  onChange={(e) =>
                    setEditingActivity({ ...editingActivity, location: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Materials</label>
                <div className="space-y-2">
                  {editingActivity.materials.map((material, index) => (
                    <input
                      key={index}
                      type="text"
                      value={material}
                      onChange={(e) => {
                        const nextMaterials = [...editingActivity.materials];
                        nextMaterials[index] = e.target.value;
                        setEditingActivity({ ...editingActivity, materials: nextMaterials });
                      }}
                      placeholder={`Material ${index + 1}`}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  ))}
                  <button
                    onClick={() =>
                      setEditingActivity({
                        ...editingActivity,
                        materials: [...editingActivity.materials, ''],
                      })
                    }
                    className="text-primary-600 hover:text-primary-700 text-sm"
                  >
                    + Add Material
                  </button>
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditingActivity(null)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <ModalButton
                variant="save"
                onClick={handleSaveEdit}
                icon={<Save className="h-4 w-4" />}
              >
                Update Activity
              </ModalButton>
            </div>
          </div>
        </div>
      )}

      {/* Activities List */}
      <div className="space-y-4">
        {activities.map((activity) => (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="border rounded-lg p-4"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="font-medium text-gray-900">{activity.name}</h3>
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                    {activity.leader}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{activity.description}</p>
                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>
                      {activity.startTime} - {activity.endTime}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MapPin className="h-4 w-4" />
                    <span>{activity.location}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600">
                    <strong>Materials:</strong> {activity.materials.join(', ')}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setEditingActivity(activity)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onRemoveActivity(activity.id)}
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
