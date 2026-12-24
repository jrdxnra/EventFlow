'use client';

import {
  CheckCircle2,
  Circle,
  Clock,
  Download,
  FileSpreadsheet,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRef, useState } from 'react';

import { useNotifications } from '@/contexts/NotificationContext';
import {
  ChecklistStatus,
  createChecklistFromTemplate,
  exportPlanningChecklistCsv,
  parsePlanningChecklistCsv,
  PlanningChecklistItem,
} from '@/lib/checklist-utils';

interface PlanningChecklistTabProps {
  eventName: string;
  items: PlanningChecklistItem[];
  onChange: (items: PlanningChecklistItem[]) => void;
}

const STATUS_META: Record<
  ChecklistStatus,
  { label: string; badgeClass: string; icon: typeof Circle }
> = {
  'not-started': {
    label: 'Not Started',
    badgeClass: 'bg-gray-100 text-gray-700 border-gray-300',
    icon: Circle,
  },
  'in-progress': {
    label: 'In Progress',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
    icon: Clock,
  },
  completed: {
    label: 'Completed',
    badgeClass: 'bg-green-100 text-green-800 border-green-300',
    icon: CheckCircle2,
  },
};

export default function PlanningChecklistTab({
  eventName,
  items,
  onChange,
}: PlanningChecklistTabProps) {
  const { confirmDialog, notify } = useNotifications();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ChecklistStatus>('all');
  const [ownerFilter, setOwnerFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const [newTask, setNewTask] = useState({
    task: '',
    roleDefinition: '',
    personInCharge: '',
    status: 'not-started' as ChecklistStatus,
    notes: '',
  });

  const owners = Array.from(
    new Set(
      items
        .map((i) => i.personInCharge.trim())
        .filter(Boolean)
    )
  ).sort();

  const completedCount = items.filter((i) => i.status === 'completed').length;
  const inProgressCount = items.filter((i) => i.status === 'in-progress').length;
  const pct = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  const filteredItems = items.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (ownerFilter !== 'all' && item.personInCharge.trim() !== ownerFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.task.toLowerCase().includes(q) ||
        item.roleDefinition.toLowerCase().includes(q) ||
        item.personInCharge.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const cycleStatus = (id: string) => {
    const order: ChecklistStatus[] = ['not-started', 'in-progress', 'completed'];
    onChange(
      items.map((item) => {
        if (item.id !== id) return item;
        const next = order[(order.indexOf(item.status) + 1) % order.length] || 'not-started';
        return { ...item, status: next };
      })
    );
  };

  const updateField = (id: string, field: keyof PlanningChecklistItem, value: string) => {
    onChange(items.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const removeItem = (id: string) => {
    onChange(items.filter((item) => item.id !== id));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.task.trim()) return;
    onChange([
      ...items,
      {
        id: `chk-${Date.now()}`,
        ...newTask,
        task: newTask.task.trim(),
      },
    ]);
    setNewTask({
      task: '',
      roleDefinition: '',
      personInCharge: '',
      status: 'not-started',
      notes: '',
    });
    setShowAddForm(false);
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const text = String(ev.target?.result || '');
      const parsed = parsePlanningChecklistCsv(text);
      if (parsed.length === 0) {
        setImportFeedback('Could not find any tasks in that CSV.');
        notify('Could not find any tasks in that CSV.', { type: 'warning' });
        return;
      }
      let shouldReplace = items.length === 0;
      if (!shouldReplace) {
        shouldReplace = await confirmDialog({
          title: `Import ${parsed.length} tasks from CSV`,
          message: `Found ${parsed.length} tasks in "${file.name}". Do you want to replace the current checklist or append them?`,
          confirmLabel: 'Replace Checklist',
          cancelLabel: 'Append to Current',
          variant: 'primary',
        });
      }
      onChange(shouldReplace ? parsed : [...items, ...parsed]);
      setImportFeedback(`Imported ${parsed.length} tasks from ${file.name}. Remember to click Save.`);
      notify(`Imported ${parsed.length} tasks from ${file.name}. Remember to click Save.`, {
        type: 'success',
      });
      setTimeout(() => setImportFeedback(null), 5000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCsvExport = () => {
    const csv = exportPlanningChecklistCsv(items);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${eventName.replace(/[^a-z0-9]+/gi, '_')}_Planning_Checklist.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadTemplate = async (type: 'major' | 'popup' | 'fdob') => {
    const label =
      type === 'fdob'
        ? 'FDOB Launch (11-task)'
        : type === 'major'
          ? 'Major Event (20-task SST)'
          : 'Pop-Up Event (8-task)';
    if (items.length > 0) {
      const confirmed = await confirmDialog({
        title: `Load ${label} template?`,
        message: `Replace the current ${items.length} tasks with the ${label} template?`,
        confirmLabel: 'Replace Tasks',
        cancelLabel: 'Cancel',
        variant: 'warning',
      });
      if (!confirmed) return;
    }
    onChange(createChecklistFromTemplate(type));
    notify(`${label} template loaded. Remember to click Save.`, { type: 'success' });
  };

  return (
    <div className="space-y-6">
      {/* Header & Progress Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1.5">
            <h2 className="text-lg font-semibold text-gray-900">
              Planning Committee Checklist
            </h2>
            <span className="text-sm font-medium text-gray-700">
              {completedCount}/{items.length} Completed ({pct}%) • {inProgressCount} In Progress
            </span>
          </div>
          <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleCsvUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center space-x-1.5 px-3 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg"
          >
            <Upload className="h-4 w-4" />
            <span>Import CSV</span>
          </button>
          <button
            type="button"
            onClick={handleCsvExport}
            disabled={items.length === 0}
            className="inline-flex items-center space-x-1.5 px-3 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center space-x-1.5 px-3 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg"
          >
            <Plus className="h-4 w-4" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {importFeedback && (
        <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-sm text-green-800">
          {importFeedback}
        </div>
      )}

      {/* Template Quick-Load Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50 border border-gray-200 rounded-lg p-3">
        <div className="flex items-center space-x-2 text-xs text-gray-600">
          <FileSpreadsheet className="h-4 w-4 text-gray-500" />
          <span>Quick-load a checklist template or import your committee CSV:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadTemplate('major')}
            className="px-2.5 py-1 text-xs font-medium bg-white border border-gray-300 rounded hover:bg-gray-100 text-gray-700"
          >
            Major Event (20 tasks)
          </button>
          <button
            type="button"
            onClick={() => loadTemplate('fdob')}
            className="px-2.5 py-1 text-xs font-medium bg-white border border-indigo-300 rounded hover:bg-indigo-50 text-indigo-700"
          >
            FDOB Launch (11 tasks)
          </button>
          <button
            type="button"
            onClick={() => loadTemplate('popup')}
            className="px-2.5 py-1 text-xs font-medium bg-white border border-gray-300 rounded hover:bg-gray-100 text-gray-700"
          >
            Pop-Up (8 tasks)
          </button>
        </div>
      </div>

      {/* Add Task Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddTask}
          className="bg-blue-50/50 border border-blue-200 rounded-lg p-4 space-y-3"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Task name (e.g., GEMS Ticket, Swag Order) *"
              value={newTask.task}
              onChange={(e) => setNewTask({ ...newTask, task: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
              required
            />
            <input
              type="text"
              placeholder="Person In Charge (e.g., Keisha / Jordan)"
              value={newTask.personInCharge}
              onChange={(e) => setNewTask({ ...newTask, personInCharge: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
            />
            <input
              type="text"
              placeholder="Notes / Ticket ID / Link"
              value={newTask.notes}
              onChange={(e) => setNewTask({ ...newTask, notes: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
            />
          </div>
          <textarea
            placeholder="Role Definition / What 'done' looks like..."
            value={newTask.roleDefinition}
            onChange={(e) => setNewTask({ ...newTask, roleDefinition: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
          />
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
              Add to Checklist
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter tasks, owners, or notes..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | ChecklistStatus)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="all">All Statuses ({items.length})</option>
          <option value="not-started">
            Not Started ({items.filter((i) => i.status === 'not-started').length})
          </option>
          <option value="in-progress">In Progress ({inProgressCount})</option>
          <option value="completed">Completed ({completedCount})</option>
        </select>
        <select
          value={ownerFilter}
          onChange={(e) => setOwnerFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="all">All Owners</option>
          {owners.map((owner) => (
            <option key={owner} value={owner}>
              {owner}
            </option>
          ))}
        </select>
      </div>

      {/* Checklist Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-700 w-36">Status</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700 w-60">Task</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">Role Definition</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700 w-44">
                Person In Charge
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700 w-56">
                Notes / Links
              </th>
              <th className="px-3 py-3 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {filteredItems.map((item) => {
              const meta = STATUS_META[item.status];
              const StatusIcon = meta.icon;
              return (
                <tr key={item.id} className="hover:bg-gray-50 align-top">
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => cycleStatus(item.id)}
                      title="Click to cycle status"
                      className={`inline-flex items-center space-x-1.5 px-2.5 py-1 text-xs font-medium rounded-full border transition-colors whitespace-nowrap ${meta.badgeClass}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      <span>{meta.label}</span>
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <textarea
                      value={item.task}
                      onChange={(e) => updateField(item.id, 'task', e.target.value)}
                      rows={2}
                      className="w-full font-medium text-gray-900 bg-transparent border border-transparent focus:border-primary-400 focus:bg-white rounded p-1 resize-none leading-snug focus:outline-none"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <textarea
                      value={item.roleDefinition}
                      onChange={(e) => updateField(item.id, 'roleDefinition', e.target.value)}
                      rows={2}
                      className="w-full text-xs text-gray-600 bg-transparent border border-transparent focus:border-primary-300 focus:bg-white rounded p-1 focus:outline-none"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={item.personInCharge}
                      onChange={(e) => updateField(item.id, 'personInCharge', e.target.value)}
                      placeholder="Unassigned"
                      className="w-full text-sm text-gray-800 bg-transparent border-b border-transparent focus:border-primary-400 focus:outline-none"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={item.notes}
                      onChange={(e) => updateField(item.id, 'notes', e.target.value)}
                      placeholder="Add ticket ID, URL, or note..."
                      className="w-full text-xs text-gray-700 bg-transparent border-b border-transparent focus:border-primary-400 focus:outline-none"
                    />
                  </td>
                  <td className="px-3 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-gray-400 hover:text-red-600"
                      title="Delete task"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
            {filteredItems.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  No checklist tasks match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
