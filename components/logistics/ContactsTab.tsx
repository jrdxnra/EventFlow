'use client';

import { motion } from 'framer-motion';
import { Edit3, Plus, Trash2, User } from 'lucide-react';
import { useState } from 'react';

import ModalButton from '@/components/ModalButton';
import { KeyContact, LogisticsContact, LogisticsTeamMember } from '@/lib/logistics-utils';
import { EventData } from '@/lib/types';

interface ContactsTabProps {
  event: EventData;
  teamMembers: LogisticsTeamMember[];
  contacts: LogisticsContact[];
  venueContact: KeyContact;
  emergencyContact: KeyContact;
  onAddContact: (contact: LogisticsContact) => void;
  onRemoveContact: (id: string) => void;
  onVenueContactChange: (contact: KeyContact) => void;
  onEmergencyContactChange: (contact: KeyContact) => void;
}

const EMPTY_CONTACT: Omit<LogisticsContact, 'id'> = {
  name: '',
  email: '',
  phone: '',
  role: '',
  category: 'other',
  notes: '',
};

export default function ContactsTab({
  event,
  teamMembers,
  contacts,
  venueContact,
  emergencyContact,
  onAddContact,
  onRemoveContact,
  onVenueContactChange,
  onEmergencyContactChange,
}: ContactsTabProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newContact, setNewContact] = useState<Omit<LogisticsContact, 'id'>>(EMPTY_CONTACT);
  const [showEditVenue, setShowEditVenue] = useState(false);
  const [showEditEmergency, setShowEditEmergency] = useState(false);

  const handleAdd = () => {
    if (!newContact.name || !newContact.role) return;
    onAddContact({ id: Date.now().toString(), ...newContact });
    setNewContact(EMPTY_CONTACT);
    setShowAddModal(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Contact List</h2>
        <ModalButton
          variant="save"
          onClick={() => setShowAddModal(true)}
          icon={<Plus className="h-4 w-4" />}
        >
          Add Contact
        </ModalButton>
      </div>

      {/* Add Contact Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add Contact</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  value={newContact.name}
                  onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={newContact.email}
                  onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={newContact.phone}
                  onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
                <input
                  type="text"
                  value={newContact.role}
                  onChange={(e) => setNewContact({ ...newContact, role: e.target.value })}
                  placeholder="e.g., Venue Manager, Caterer, Photographer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={newContact.category}
                  onChange={(e) =>
                    setNewContact({
                      ...newContact,
                      category: e.target.value as LogisticsContact['category'],
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="team">Team Member</option>
                  <option value="venue">Venue</option>
                  <option value="emergency">Emergency</option>
                  <option value="vendor">Vendor</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={newContact.notes || ''}
                  onChange={(e) => setNewContact({ ...newContact, notes: e.target.value })}
                  rows={2}
                  placeholder="Additional notes about this contact..."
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
                Add Contact
              </ModalButton>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Team Contacts */}
        <div className="bg-blue-50 rounded-lg p-4">
          <h3 className="font-medium text-blue-900 mb-4">Team Contacts</h3>
          <div className="space-y-3">
            {teamMembers.map((member) => (
              <div key={member.id} className="bg-white rounded p-3">
                <div className="font-medium text-gray-900">{member.name}</div>
                <div className="text-sm text-gray-600">{member.role}</div>
                <div className="text-sm text-gray-600">{member.email}</div>
                <div className="text-sm text-gray-600">{member.phone}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Additional Contacts */}
        <div className="bg-green-50 rounded-lg p-4">
          <h3 className="font-medium text-green-900 mb-4">Additional Contacts</h3>
          <div className="space-y-3">
            {contacts.map((contact) => (
              <motion.div
                key={contact.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded p-3 relative"
              >
                <button
                  onClick={() => onRemoveContact(contact.id)}
                  className="absolute top-2 right-2 text-red-600 hover:text-red-800"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <div className="font-medium text-gray-900">{contact.name}</div>
                <div className="text-sm text-gray-600">{contact.role}</div>
                {contact.email && <div className="text-sm text-gray-600">{contact.email}</div>}
                {contact.phone && <div className="text-sm text-gray-600">{contact.phone}</div>}
                {contact.notes && (
                  <div className="text-sm text-gray-500 italic mt-1">{contact.notes}</div>
                )}
              </motion.div>
            ))}
            {contacts.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                <User className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No additional contacts yet. Add some using the button above.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Key Contacts */}
      <div className="mt-6 bg-yellow-50 rounded-lg p-4">
        <h3 className="font-medium text-yellow-900 mb-4">Key Contacts</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded p-3">
            <div className="font-medium text-gray-900">Event Lead</div>
            <div className="text-sm text-gray-600">{event.pointOfContact.name}</div>
            <div className="text-sm text-gray-600">{event.pointOfContact.email}</div>
            <div className="text-sm text-gray-600">{event.pointOfContact.phone}</div>
          </div>
          <div className="bg-white rounded p-3 relative">
            <button
              onClick={() => setShowEditVenue(true)}
              className="absolute top-2 right-2 text-blue-600 hover:text-blue-800"
              title="Edit venue contact"
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <div className="font-medium text-gray-900">{venueContact.name}</div>
            <div className="text-sm text-gray-600">{event.location}</div>
            {venueContact.email && <div className="text-sm text-gray-600">{venueContact.email}</div>}
            {venueContact.phone && <div className="text-sm text-gray-600">{venueContact.phone}</div>}
            <div className="text-sm text-gray-600">{venueContact.notes}</div>
          </div>
          <div className="bg-white rounded p-3 relative">
            <button
              onClick={() => setShowEditEmergency(true)}
              className="absolute top-2 right-2 text-blue-600 hover:text-blue-800"
              title="Edit emergency contact"
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <div className="font-medium text-gray-900">{emergencyContact.name}</div>
            <div className="text-sm text-gray-600">{emergencyContact.phone}</div>
            {emergencyContact.email && (
              <div className="text-sm text-gray-600">{emergencyContact.email}</div>
            )}
            <div className="text-sm text-gray-600">{emergencyContact.notes}</div>
            <div className="text-sm text-gray-600">Event Lead: {event.pointOfContact.phone}</div>
          </div>
        </div>
      </div>

      {/* Edit Venue Contact Modal */}
      {showEditVenue && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edit Venue Contact</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Venue Name</label>
                <input
                  type="text"
                  value={event.location}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Name</label>
                <input
                  type="text"
                  value={venueContact.name}
                  onChange={(e) => onVenueContactChange({ ...venueContact, name: e.target.value })}
                  placeholder="e.g., John Smith, Venue Manager"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={venueContact.email}
                  onChange={(e) => onVenueContactChange({ ...venueContact, email: e.target.value })}
                  placeholder="venue@example.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={venueContact.phone}
                  onChange={(e) => onVenueContactChange({ ...venueContact, phone: e.target.value })}
                  placeholder="(555) 123-4567"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={venueContact.notes}
                  onChange={(e) => onVenueContactChange({ ...venueContact, notes: e.target.value })}
                  rows={2}
                  placeholder="Additional venue contact information..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowEditVenue(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowEditVenue(false)}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Emergency Contact Modal */}
      {showEditEmergency && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edit Emergency Contact</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Name</label>
                <input
                  type="text"
                  value={emergencyContact.name}
                  onChange={(e) =>
                    onEmergencyContactChange({ ...emergencyContact, name: e.target.value })
                  }
                  placeholder="e.g., Emergency Contact, Security"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={emergencyContact.phone}
                  onChange={(e) =>
                    onEmergencyContactChange({ ...emergencyContact, phone: e.target.value })
                  }
                  placeholder="911 or specific emergency number"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={emergencyContact.email}
                  onChange={(e) =>
                    onEmergencyContactChange({ ...emergencyContact, email: e.target.value })
                  }
                  placeholder="emergency@example.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={emergencyContact.notes}
                  onChange={(e) =>
                    onEmergencyContactChange({ ...emergencyContact, notes: e.target.value })
                  }
                  rows={2}
                  placeholder="Emergency contact instructions..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowEditEmergency(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowEditEmergency(false)}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
