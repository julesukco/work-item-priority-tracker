import React, { useState } from 'react';
import { Plus, User, UserCheck } from 'lucide-react';

interface AddItemFormProps {
  onAdd: (title: string, description: string, source: 'self' | 'assigned') => void;
}

export function AddItemForm({ onAdd }: AddItemFormProps) {
  const [title, setTitle] = useState('');
  const [source, setSource] = useState<'self' | 'assigned'>('self');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    onAdd(title.trim(), '', source);
    setTitle('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleToggleSource = () => {
    setSource(source === 'self' ? 'assigned' : 'self');
  };

  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleToggleAndFocus = () => {
    handleToggleSource();
    // Focus the input field in this specific form after toggling
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 0);
  };
  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 rounded-lg p-1 border border-gray-200">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleToggleAndFocus}
          className={`p-1 rounded transition-colors ${
            source === 'self' 
              ? 'bg-blue-100 text-blue-600' 
              : 'bg-orange-100 text-orange-600'
          }`}
          title={source === 'self' ? 'Self-generated' : 'Assigned by others'}
        >
          {source === 'self' ? <User size={14} /> : <UserCheck size={14} />}
        </button>
        <input
          ref={inputRef}
          type="text"
          placeholder="Add item..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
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