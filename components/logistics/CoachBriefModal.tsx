'use client';

import { Check, Copy, Mail, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CoachBriefModalProps {
  isOpen: boolean;
  subject: string;
  body: string;
  recipientEmails: string[];
  onClose: () => void;
}

export default function CoachBriefModal({
  isOpen,
  subject,
  body,
  recipientEmails,
  onClose,
}: CoachBriefModalProps) {
  const [editableSubject, setEditableSubject] = useState(subject);
  const [editableBody, setEditableBody] = useState(body);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setEditableSubject(subject);
      setEditableBody(body);
      setCopied(false);
    }
  }, [isOpen, subject, body]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${editableSubject}\n\n${editableBody}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (error) {
      console.error('Failed to copy coach brief:', error);
    }
  };

  const mailtoHref = `mailto:${encodeURIComponent(recipientEmails.join(','))}?subject=${encodeURIComponent(
    editableSubject
  )}&body=${encodeURIComponent(editableBody)}`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Coach Staffing &amp; Logistics Email</h3>
            <p className="text-xs text-gray-500">
              Auto-generated from your current team roles, stations, schedule, and equipment checklist
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1"
            title="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {recipientEmails.length > 0 && (
            <div className="text-xs text-gray-600 bg-gray-50 px-3 py-2 rounded border">
              <span className="font-medium text-gray-700">Assigned Coaches: </span>
              {recipientEmails.join(', ')}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <input
              type="text"
              value={editableSubject}
              onChange={(e) => setEditableSubject(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Body</label>
            <textarea
              value={editableBody}
              onChange={(e) => setEditableBody(e.target.value)}
              rows={16}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50 rounded-b-xl">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 font-medium"
          >
            Close
          </button>
          <div className="flex items-center space-x-3">
            <a
              href={mailtoHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100"
            >
              <Mail className="h-4 w-4" />
              <span>Open in Mail</span>
            </a>
            <button
              onClick={handleCopy}
              className="inline-flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? 'Copied!' : 'Copy Email'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
