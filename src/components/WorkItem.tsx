import React, { useState } from 'react';
import { WorkItem as WorkItemType } from '../types';
import { GripVertical, X, User, UserCheck, Plus, Check } from 'lucide-react';

interface WorkItemProps {
  item: WorkItemType;
  onRemove: (id: string) => void;
  onUpdate: (id: string, title: string, description?: string) => void;
  onUpdateSource: (id: string, source: 'self' | 'assigned') => void;
  onActivityIncrement: (id: string) => void;
  onComplete: (id: string) => void;
  onDragStart: (e: React.DragEvent, item: WorkItemType) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, targetItem: WorkItemType) => void;
}

export function WorkItem({ item, onRemove, onUpdate, onUpdateSource, onActivityIncrement, onComplete, onDragStart, onDragOver, onDrop }: WorkItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description || '');

  const today = new Date().toISOString().split('T')[0];
  const todayCount = item.dailyActivity[today] || 0;

  const handleSave = () => {
    if (title.trim()) {
      onUpdate(item.id, title.trim(), description.trim() || undefined);
      setIsEditing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
    if (e.key === 'Escape') {
      setTitle(item.title);
      setDescription(item.description || '');
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <div className="bg-white rounded-lg border-2 border-blue-300 p-2 shadow-sm">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSave}
          className="w-full text-sm font-medium bg-transparent border-none outline-none mb-0.5"
          autoFocus
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSave}
          placeholder="Description..."
          className="w-full text-xs text-gray-600 bg-transparent border-none outline-none resize-none"
          rows={1}
        />
      </div>
    );
  }

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, item)}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, item)}
      className="group bg-white rounded-lg border border-gray-200 p-1.5 hover:shadow-sm transition-all"
    >
      <div className="flex items-start gap-1">
        <GripVertical className="text-gray-300 mt-0.5 flex-shrink-0" size={14} />
        
        <button
          onClick={(e) => {
            e.stopPropagation();
            onUpdateSource(item.id, item.source === 'self' ? 'assigned' : 'self');
          }}
          className="hover:bg-gray-100 rounded p-0.5 transition-colors"
          title={`Click to change to ${item.source === 'self' ? 'assigned' : 'self-generated'}`}
        >
          {item.source === 'self' ? (
            <User className="text-blue-500 mt-0.5 flex-shrink-0" size={14} />
          ) : (
            <UserCheck className="text-orange-500 mt-0.5 flex-shrink-0" size={14} />
          )}
        </button>
        
        <div 
          className="flex-1 min-w-0 cursor-pointer" 
          onClick={() => setIsEditing(true)}
        >
          <h4 className="text-sm font-medium text-gray-900 leading-tight">{item.title}</h4>
          {item.description && (
            <p className="text-xs text-gray-600 mt-0 leading-tight">{item.description}</p>
          )}
        </div>
        
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onComplete(item.id);
            }}
            className="bg-green-100 text-green-700 hover:bg-green-200 transition-colors p-1 rounded"
            title="Mark as complete"
          >
            <Check size={12} />
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onActivityIncrement(item.id);
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-all ${
              todayCount > 0 
                ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                : 'bg-red-200 text-red-800 hover:bg-red-300'
            }`}
          >
            <Plus size={10} />
            {todayCount > 0 && <span>{todayCount}</span>}
          </button>
        </div>
        
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove(item.id);
          }}
          className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all p-1"
        >
          <X size={12} />
        </button>
      </div>
    </div>
  );
}