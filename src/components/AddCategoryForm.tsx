import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { getRandomColor } from '../utils/colors';

interface AddCategoryFormProps {
  onAdd: (name: string, color: string) => void;
}

export function AddCategoryForm({ onAdd }: AddCategoryFormProps) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    onAdd(name.trim(), getRandomColor());
    setName('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-100 rounded-lg p-1.5 border-2 border-dashed border-gray-300">
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Add category..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 text-sm px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="bg-blue-500 text-white p-1 rounded hover:bg-blue-600 transition-colors"
        >
          <Plus size={16} />
        </button>
      </div>
    </form>
  );
}