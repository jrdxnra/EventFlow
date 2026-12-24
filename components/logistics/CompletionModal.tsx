'use client';

import { Check } from 'lucide-react';
import Link from 'next/link';

interface CompletionModalProps {
  isOpen: boolean;
  assignedTeamCount: number;
  activitiesCount: number;
  scheduleCount: number;
  contactsCount: number;
  onPrint: () => void;
  onClose: () => void;
}

export default function CompletionModal({
  isOpen,
  assignedTeamCount,
  activitiesCount,
  scheduleCount,
  contactsCount,
  onPrint,
  onClose,
}: CompletionModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md mx-4">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
            <Check className="h-6 w-6 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Logistics Planning Complete!
          </h3>
          <p className="text-sm text-gray-600 mb-6">
            Your event logistics are ready. Here&apos;s what you can do next:
          </p>

          <div className="space-y-4 mb-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">Logistics Summary</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Team Members:</span>
                  <span className="ml-2 font-medium">{assignedTeamCount}</span>
                </div>
                <div>
                  <span className="text-gray-600">Activities:</span>
                  <span className="ml-2 font-medium">{activitiesCount}</span>
                </div>
                <div>
                  <span className="text-gray-600">Schedule Items:</span>
                  <span className="ml-2 font-medium">{scheduleCount}</span>
                </div>
                <div>
                  <span className="text-gray-600">Contacts:</span>
                  <span className="ml-2 font-medium">{contactsCount}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col space-y-3">
            <button
              onClick={() => {
                onPrint();
                onClose();
              }}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Print Logistics Plan
            </button>

            <Link
              href="/"
              onClick={onClose}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-center"
            >
              Return to Calendar
            </Link>

            <button
              onClick={onClose}
              className="w-full px-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
            >
              Continue Editing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
