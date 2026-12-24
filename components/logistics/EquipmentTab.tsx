'use client';

import { CheckSquare, Package, Plus, Square, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { EquipmentItem } from '@/lib/logistics-utils';

interface EquipmentTabProps {
  equipment: EquipmentItem[];
  onTogglePacked: (id: string) => void;
  onAddItem: (item: EquipmentItem) => void;
  onRemoveItem: (id: string) => void;
}

const CATEGORIES: Array<{ id: EquipmentItem['category']; label: string }> = [
  { id: 'hardware', label: 'Hardware & Tech' },
  { id: 'equipment', label: 'Challenge Equipment' },
  { id: 'branding', label: 'Branding & Signage' },
  { id: 'prizes', label: 'Prizes & Giveaways' },
];

export default function EquipmentTab({
  equipment,
  onTogglePacked,
  onAddItem,
  onRemoveItem,
}: EquipmentTabProps) {
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<EquipmentItem['category']>('equipment');

  const packedCount = equipment.filter((i) => i.packed).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddItem({
      id: `eq-${Date.now()}`,
      name: newName.trim(),
      category: newCategory,
      packed: false,
    });
    setNewName('');
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Equipment &amp; Supplies Checklist</h2>
          <p className="text-sm text-gray-600">
            {packedCount} of {equipment.length} items packed &amp; ready
          </p>
        </div>
      </div>

      {/* Add Item Form */}
      <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2 mb-6">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Add equipment or supply item (e.g., 2 Concept2 Rowers, Sticker Pack)..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
        />
        <select
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value as EquipmentItem['category'])}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center space-x-1.5 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium"
        >
          <Plus className="h-4 w-4" />
          <span>Add</span>
        </button>
      </form>

      {equipment.length === 0 ? (
        <div className="text-center py-8 text-gray-500 border border-dashed rounded-lg">
          <Package className="h-10 w-10 mx-auto mb-2 text-gray-300" />
          <p className="text-sm">No equipment items yet. Add items above or select Challenge Kits on the event.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CATEGORIES.map((category) => {
            const categoryItems = equipment.filter((i) => i.category === category.id);
            if (categoryItems.length === 0) return null;

            return (
              <div key={category.id} className="border rounded-lg p-4 bg-gray-50">
                <h3 className="text-sm font-semibold text-gray-800 mb-3">{category.label}</h3>
                <div className="space-y-2">
                  {categoryItems.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between p-2.5 rounded-md border bg-white ${
                        item.packed ? 'border-green-200 bg-green-50/50' : 'border-gray-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onTogglePacked(item.id)}
                        className="flex items-center space-x-2.5 text-left flex-1"
                      >
                        {item.packed ? (
                          <CheckSquare className="h-4 w-4 text-green-600 flex-shrink-0" />
                        ) : (
                          <Square className="h-4 w-4 text-gray-400 flex-shrink-0" />
                        )}
                        <span
                          className={`text-sm ${
                            item.packed ? 'line-through text-gray-400' : 'text-gray-800'
                          }`}
                        >
                          {item.name}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="text-gray-400 hover:text-red-600 ml-2"
                        title="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
